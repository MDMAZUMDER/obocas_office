import {useTranslations} from 'next-intl';

export default function HomePage() {
  const t = useTranslations('Index');

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <section className="text-center">
        <h1 className="text-3xl font-semibold sm:text-4xl tracking-tight">
          {t('title')}
        </h1>
        <p className="mt-4 text-slate-600">
          {t('description')}
        </p>
      </section>
    </main>
  );
}
