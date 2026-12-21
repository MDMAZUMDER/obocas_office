// Runs in the signed-in browser. The People token and birthday never reach our server.
export function years(date, now = new Date()) {
  if (!date?.year || !date.month || !date.day) return null;
  const { year, month, day } = date;
  const birthday = new Date(Date.UTC(year, month - 1, day));
  if (
    birthday.getUTCFullYear() !== year ||
    birthday.getUTCMonth() + 1 !== month ||
    birthday.getUTCDate() !== day
  )
    return null;
  const age =
    now.getFullYear() -
    year -
    Number((now.getMonth() + 1) * 100 + now.getDate() < month * 100 + day);
  return age >= 1 && age <= 120 ? age : null;
}
export function agePrompt(lang, client, years) {
  const [notice, allow, skip, failed] = {
    bn: [
      "আপনি চাইলে Google থেকে জন্মতারিখ নিয়ে বয়স হিসাব করব। শুধু বয়স সেভ হবে।",
      "Google থেকে বয়স নিন",
      "এড়িয়ে যান",
      "বয়স পাওয়া যায়নি। প্রোফাইলে নিজে লিখতে পারেন।",
    ],
    en: [
      "Use your Google birthday to calculate your age? Only age is saved.",
      "Import age",
      "Skip",
      "Age unavailable. You can add it in your profile.",
    ],
    ar: [
      "هل نحسب عمرك من تاريخ ميلاد Google؟ نحفظ العمر فقط.",
      "استيراد العمر",
      "تخطّ",
      "تعذر الحصول على العمر. يمكنك إضافته في ملفك.",
    ],
  }[lang];
  const text = document.querySelector(".sub"),
    slot = document.getElementById("signin");
  const button = document.createElement("button"),
    next = document.createElement("button");
  text.textContent = notice;
  button.textContent = allow;
  next.textContent = skip;
  slot.replaceChildren(button, next);
  next.onclick = () => location.reload();
  const fail = () => {
    text.textContent = failed;
    button.disabled = false;
  };
  button.onclick = () => {
    button.disabled = true;
    try {
      google.accounts.oauth2
        .initTokenClient({
          client_id: client,
          scope:
            "openid email https://www.googleapis.com/auth/user.birthday.read",
          include_granted_scopes: false,
          error_callback: fail,
          callback: async (response) => {
            try {
              if (!response.access_token) throw Error();
              const headers = {
                Authorization: "Bearer " + response.access_token,
              };
              const [user, profile] = await Promise.all([
                fetch("https://openidconnect.googleapis.com/v1/userinfo", {
                  headers,
                }),
                fetch("/api/profile"),
              ]);
              if (!user.ok || !profile.ok) throw Error();
              const account = await user.json(),
                current = await profile.json();
              if (
                !current.email ||
                !account.email_verified ||
                account.email !== current.email
              )
                throw Error();
              const result = await fetch(
                "https://people.googleapis.com/v1/people/me?personFields=birthdays",
                { headers },
              );
              if (!result.ok) throw Error();
              const birthdays = (await result.json()).birthdays || [];
              const age = years(
                (birthdays.find((b) => b.metadata?.primary) || birthdays[0])
                  ?.date,
              );
              if (!age) throw Error();
              const saved = await fetch("/api/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ importAge: age, email: current.email }),
              });
              if (!saved.ok) throw Error();
              location.reload();
            } catch {
              fail();
            }
          },
        })
        .requestAccessToken();
    } catch {
      fail();
    }
  };
}
