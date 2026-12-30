export type Localized={bn:string;en:string;ar:string};
export type SchemaField={key:string;type:string;label:Localized;required?:boolean;section?:string;maxLength?:number;maxItems?:number;min?:number;max?:number;options?:string[];default?:string|Localized;placeholder?:string;help?:Localized};
export type SchemaSection={id:string;title:Localized;fields:SchemaField[]};
export type TemplatePackage={slug:string;names:Localized;descriptions:Localized;category:string;sections:SchemaSection[]};
export const FIELD_TYPES:string[];
export function slugify(v?:string):string;
export function normalizePackage(meta?:any,fallbackTitle?:string):TemplatePackage;
export function allFields(sections?:SchemaSection[]):SchemaField[];
export function defaultsFor(sections?:SchemaSection[],locale?:string):Record<string,string>;
export function missingFields(sections?:SchemaSection[],values?:Record<string,string>,card?:any):SchemaField[];
export function placeholderValues(sections?:SchemaSection[],values?:Record<string,string>,card?:any,title?:string):Record<string,string>;
export function validSchema(sections?:any):boolean;

export function editableSections(sections?:SchemaSection[]):SchemaSection[];
