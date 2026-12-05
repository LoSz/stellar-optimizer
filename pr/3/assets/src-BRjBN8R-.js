import{o as e,t}from"./rolldown-runtime-C0FnF6B9.js";import{L as n,f as r,j as i,n as a,nt as o}from"./DatabaseContext-BZ7zPbvm.js";import{t as s,u as c}from"./useTranslation-BN8wiJsN.js";import{U as l,a as u,ar as d,i as f,n as p,r as m,t as h}from"./emotion-react-jsx-runtime.browser.esm-CcO0NCyO.js";import{a as g,n as _,r as v,t as y}from"./createSvgIcon-D2TulwUc.js";import{t as b}from"./CardContent-C5HTOXYJ.js";import{t as x}from"./CardThemed-CIfvgmjv.js";import{t as S}from"./Grid-CKVhM06-.js";import{t as C}from"./Link-Cphnajpc.js";import{n as w,t as T}from"./Tabs-YpAM3_Sx.js";import{t as E}from"./SqBadge-D4AAUu2x.js";import{t as D}from"./CodeBlock-CjUu_AeI.js";import{a as O,l as k,r as A}from"./dist-CgmaJuIP.js";import{t as j}from"./PageHeader-DKCb4acs.js";import"./src-BOLHde91.js";import{t as M}from"./useDatabase-DLR3z6lN.js";import{t as N}from"./statPercent-CIuJoRXW.js";import{Zr as P,oi as F}from"./index-DQ69MAk7.js";var I=t((e=>{var t=l();Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var n=t(y()),r=d();e.default=(0,n.default)((0,r.jsx)(`path`,{d:`M16.01 11H4v2h12.01v3L20 12l-3.99-4z`}),`ArrowRightAlt`)})),L=e(c()),R=e(I()),z=`https://stellaroptimizer.com/#/teams/import?data=z.<base64url(deflateRaw(JSON))>`;function B(){return p(x,{children:m(b,{sx:{display:`flex`,flexDirection:`column`,gap:1.5},children:[p(u,{variant:`h5`,children:`Team links`}),p(u,{children:`A team link opens a team from another site in Stellar Optimizer: its members, their builds and its rotation. The player imports it as a new team, then runs it on those builds or switches to their own. No server or API is needed: the team rides in the link.`}),p(D,{text:z}),p(u,{children:`The format (fields, rules, rotation syntax and code to make the link) is on its own page.`}),p(`div`,{children:p(g,{variant:`outlined`,color:`inherit`,href:`/import-spec/`,target:`_blank`,rel:`noopener`,children:`Team link format`})})]})})}function V(){let{params:{currentTab:e}}=k(`/doc/:currentTab`)??{params:{currentTab:``}};return m(f,{display:`flex`,flexDirection:`column`,gap:1,children:[p(j,{title:`Documentation`,actions:p(E,{color:`info`,children:`Version 3`})}),p(x,{children:p(b,{children:m(S,{container:!0,spacing:1,children:[p(S,{item:!0,xs:12,md:2,children:p(x,{bgt:`light`,sx:{height:`100%`},children:m(T,{orientation:`vertical`,value:e,"aria-label":`Documentation Navigation`,sx:{borderRight:1,borderColor:`divider`},children:[p(w,{label:`Overview`,value:``,component:F,to:``}),p(w,{label:`Key naming convention`,value:`KeyNaming`,component:F,to:`KeyNaming`}),p(w,{label:p(`code`,{children:`StatKey`}),value:`StatKey`,component:F,to:`StatKey`}),p(w,{label:p(`code`,{children:`ArtifactSetKey`}),value:`ArtifactSetKey`,component:F,to:`ArtifactSetKey`}),p(w,{label:p(`code`,{children:`CharacterKey`}),value:`CharacterKey`,component:F,to:`CharacterKey`}),p(w,{label:p(`code`,{children:`WeaponKey`}),value:`WeaponKey`,component:F,to:`WeaponKey`}),p(w,{label:p(`code`,{children:`MaterialKey`}),value:`MaterialKey`,component:F,to:`MaterialKey`}),p(w,{label:`Team links`,value:`TeamLink`,component:F,to:`TeamLink`}),p(w,{label:`Version History`,value:`VersionHistory`,component:F,to:`VersionHistory`})]})})}),p(S,{item:!0,xs:12,md:10,children:p(x,{bgt:`light`,sx:{height:`100%`},children:p(b,{children:p(L.Suspense,{fallback:p(_,{variant:`rectangular`,width:`100%`,height:600}),children:m(O,{children:[p(A,{index:!0,element:p(K,{})}),p(A,{path:`/VersionHistory`,element:p($,{})}),p(A,{path:`/MaterialKey`,element:p(Q,{})}),p(A,{path:`/ArtifactSetKey`,element:p(Y,{})}),p(A,{path:`/WeaponKey`,element:p(Z,{})}),p(A,{path:`/CharacterKey`,element:p(X,{})}),p(A,{path:`/StatKey`,element:p(J,{})}),p(A,{path:`/KeyNaming`,element:p(q,{})}),p(A,{path:`/TeamLink`,element:p(B,{})})]})})})})})]})})})]})}var H=`interface IGOOD {
  format: "GOOD" // A way for people to recognize this format.
  version: number // GOOD API version.
  source: string // The app that generates this data.
  characters?: ICharacter[]
  artifacts?: IArtifact[]
  weapons?: IWeapon[]
  materials?: { // Added in version 2
    [key:MaterialKey]: number
  }
}`,U=`interface IArtifact {
  setKey: SetKey //e.g. "GladiatorsFinale"
  slotKey: SlotKey //e.g. "plume"
  level: number //0-20 inclusive
  rarity: number //1-5 inclusive
  mainStatKey: StatKey
  location: CharacterKey|"" //where "" means not equipped.
  lock: boolean //Whether the artifact is locked in game.
  substats: ISubstat[]
  // Below are new to GOOD 3
  totalRolls?: number // 3-9 for valid 5* artifacts; includes starting rolls
  astralMark?: boolean // Favorite star in-game
  elixirCrafted?: boolean // Flag for if the artifact was created using Sanctifying Elixir. This guarantees the main stat + 2 additional rolls on the first 2 substats
  unactivatedSubstats?: ISubstat[] // Unactivated substat(s). Once a substat is activated, it should be moved to \`substats\` instead
}

interface ISubstat {
  key: StatKey //e.g. "critDMG_"
  value: number //e.g. 19.4
  // Below is new to GOOD 3
  initialValue?: number // Initial roll of the artifact, if it is known. This includes the first roll of this stat, even if it was not revealed initially e.g. from \`unactivatedSubstats\`
}

type SlotKey = "flower" | "plume" | "sands" | "goblet" | "circlet"`,W=`interface IWeapon {
  key: WeaponKey //"CrescentPike"
  level: number //1-90 inclusive
  ascension: number //0-6 inclusive. need to disambiguate 80/90 or 80/80
  refinement: number //1-5 inclusive
  location: CharacterKey | "" //where "" means not equipped.
  lock: boolean //Whether the weapon is locked in game.
}`,G=`interface ICharacter {
  key: CharacterKey //e.g. "Rosaria"
  level: number //1-100 inclusive
  constellation: number //0-6 inclusive
  ascension: number //0-6 inclusive. need to disambiguate 80/90 or 80/80
  talent: { //does not include boost from constellations. 1-15 inclusive
    auto: number
    skill: number
    burst: number
  }
}`;function K(){return m(h,{children:[p(u,{gutterBottom:!0,variant:`h4`,children:`Genshin Open Object Description (GOOD)`}),m(u,{gutterBottom:!0,children:[p(`strong`,{children:`GOOD`}),` is a data format description to map Genshin Data into a parsable JSON. This is intended to be a standardized format to allow Genshin developers/programmers to transfer data without needing manual conversion.`]}),p(u,{gutterBottom:!0,children:`Stellar Optimizer's database export conforms to this format. For compatibility with other GOOD tools, exports keep the source name shown in the examples below.`}),p(D,{text:H}),p(`br`,{}),p(u,{gutterBottom:!0,variant:`h4`,children:`Artifact data representation`}),p(D,{text:U}),p(`br`,{}),p(u,{gutterBottom:!0,variant:`h4`,children:`Weapon data representation`}),p(D,{text:W}),p(`br`,{}),p(u,{gutterBottom:!0,variant:`h4`,children:`Character data representation`}),p(D,{text:G})]})}function q(){return m(x,{children:[p(b,{children:p(u,{children:`Key Naming Convention`})}),p(v,{}),m(b,{children:[m(u,{gutterBottom:!0,children:[`The keys in the GOOD format, like Artifact sets, weapon keys, character keys, are all in `,p(`strong`,{children:`PascalCase`}),`. This makes the name easy to derive from the in-game text, assuming no renames occur. If a rename is needed, then the standard will have to increment versions. (Last change was in 1.2 when the Prototype weapons were renamed)`]}),m(u,{gutterBottom:!0,children:[` `,`To derive the PascalKey from a specific name, remove all symbols from the name, and Capitalize each word:`]}),m(u,{children:[p(`code`,{children:`Gladiator's Finale`}),` `,p(R.default,{sx:{verticalAlign:`bottom`}}),` `,p(`code`,{children:`GladiatorsFinale`})]}),m(u,{children:[p(`code`,{children:`Spirit Locket of Boreas`}),` `,p(R.default,{sx:{verticalAlign:`bottom`}}),` `,p(`code`,{children:`SpiritLocketOfBoreas`})]}),m(u,{children:[p(`code`,{children:`"The Catch"`}),` `,p(R.default,{sx:{verticalAlign:`bottom`}}),` `,p(`code`,{children:`TheCatch`})]})]})]})}function J(){let{t:e}=s(`statKey_gen`),t=`type StatKey\n  = ${[`hp`,`hp_`,`atk`,`atk_`,`def`,`def_`,`eleMas`,`enerRech_`,`heal_`,`critRate_`,`critDMG_`,`physical_dmg_`,`anemo_dmg_`,`geo_dmg_`,`electro_dmg_`,`hydro_dmg_`,`pyro_dmg_`,`cryo_dmg_`,`dendro_dmg_`].map(t=>`"${t}" //${e(t)}${N(t)}`).join(`
  | `)}`;return m(h,{children:[p(u,{gutterBottom:!0,variant:`h4`,children:`StatKey`}),p(D,{text:t})]})}function Y(){let{t:e}=s(`artifactNames_gen`),t=`type ArtifactSetKey\n  = ${[...new Set(o)].sort().map(t=>`"${t}" //${e(`artifactNames_gen:${t}`)}`).join(`
  | `)}`;return m(h,{children:[p(u,{gutterBottom:!0,variant:`h4`,children:`ArtifactSetKey`}),p(D,{text:t})]})}function X(){let{t:e}=s(`charNames_gen`),t=M(),{gender:r}=P(),a=`type CharacterKey\n  = ${[...new Set(i)].sort().map(i=>`"${i}" //${e(`charNames_gen:${n(t.chars.LocationToCharacterKey(i),r)}`)}`).join(`
  | `)}`;return m(h,{children:[p(u,{gutterBottom:!0,variant:`h4`,children:`CharacterKey`}),p(D,{text:a})]})}function Z(){let{t:e}=s(`weaponNames_gen`),t=`type WeaponKey\n  = ${[...new Set(r)].sort().map(t=>`"${t}" //${e(`weaponNames_gen:${t}`)}`).join(`
  | `)}`;return m(h,{children:[p(u,{gutterBottom:!0,variant:`h4`,children:`WeaponKey`}),p(D,{text:t})]})}function Q(){let{t:e}=s(`material_gen`),t=`type MaterialKey\n  = ${Object.keys(a.material).sort().map(t=>`"${t}" // ${e(`${t}.name`)}`).join(`
  | `)}`;return m(h,{children:[p(u,{gutterBottom:!0,variant:`h4`,children:`MaterialKey`}),m(u,{gutterBottom:!0,children:[`The item names are taken from the english translation, and then converted into`,` `,p(C,{component:F,to:`KeyNaming`,children:p(`code`,{children:`PascalCase`})}),`.`]}),p(D,{text:t})]})}function $(){return m(f,{display:`flex`,flexDirection:`column`,gap:2,children:[p(u,{gutterBottom:!0,variant:`h4`,children:`Version History`}),m(x,{children:[p(b,{children:p(u,{children:`Version 1`})}),p(v,{}),p(b,{children:m(u,{children:[`Created general `,p(`code`,{children:`IGOOD`}),` format with character, weapon, artifact fields.`]})})]}),m(x,{children:[p(b,{children:p(u,{children:`Version 2`})}),p(v,{}),p(b,{children:m(u,{children:[`Adds `,p(`code`,{children:`materials`}),` field to `,p(`code`,{children:`IGOOD`}),`. All other fields remain the same. V2 is backwards compatible with V1.`]})})]}),m(x,{children:[p(b,{children:p(u,{children:`Version 3`})}),p(v,{}),p(b,{children:m(u,{children:[`Adds new fields to `,p(`code`,{children:`IArtifact`}),` to represent new in-game properties, store initial rolls for reroll information, and help differentiate between 3 and 4-line starts for 5* artifacts. All other fields remain the same. V3 is backwards compatible with V2.`,p(`br`,{}),`New fields for `,p(`code`,{children:`IArtifact`}),`:`,` `,p(`code`,{children:`totalRolls, astralMark, elixirCrafted, unactivatedSubstats`}),p(`br`,{}),`New field for `,p(`code`,{children:`ISubstat`}),`: `,p(`code`,{children:`initialValue`})]})})]})]})}export{V as default};