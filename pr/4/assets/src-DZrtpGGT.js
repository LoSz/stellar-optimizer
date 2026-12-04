import{o as e,t}from"./rolldown-runtime-C0FnF6B9.js";import{L as n,f as r,j as i,n as a,nt as o}from"./DatabaseContext-4zV2Fm6Q.js";import{t as s,u as c}from"./useTranslation-BN8wiJsN.js";import{W as l,a as u,i as d,n as f,o as p,or as m,r as h,t as g}from"./CardThemed-CixpZkXC.js";import{a as _,n as v,r as y,t as b}from"./createSvgIcon-lAZc_uLb.js";import{t as x}from"./CardContent-DWfiDCLZ.js";import{t as S}from"./Grid-D6oMDf40.js";import{t as C}from"./Link-BOzBTON_.js";import{n as w,t as T}from"./Tabs-2SCK4MX1.js";import{t as E}from"./SqBadge-7RAocCo2.js";import{t as D}from"./CodeBlock-BHDe33-7.js";import{a as O,l as k,r as A}from"./dist-CgmaJuIP.js";import{t as j}from"./PageHeader-Zlp6hVsc.js";import"./src-BOLHde91.js";import{t as M}from"./useDatabase-elwXi5X5.js";import{t as N}from"./statPercent-CIuJoRXW.js";import{Zr as P,oi as F}from"./index-Q0Lo1Rjl.js";var I=t((e=>{var t=l();Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var n=t(b()),r=m();e.default=(0,n.default)((0,r.jsx)(`path`,{d:`M16.01 11H4v2h12.01v3L20 12l-3.99-4z`}),`ArrowRightAlt`)})),L=e(c()),R=e(I()),z=`https://stellaroptimizer.com/#/teams/import?data=z.<base64url(deflateRaw(JSON))>`;function B(){return h(g,{children:d(x,{sx:{display:`flex`,flexDirection:`column`,gap:1.5},children:[h(p,{variant:`h5`,children:`Team links`}),h(p,{children:`A team link opens a team from another site in Stellar Optimizer: its members, their builds and its rotation. The player imports it as a new team, then runs it on those builds or switches to their own. No server or API is needed: the team rides in the link.`}),h(D,{text:z}),h(p,{children:`The format (fields, rules, rotation syntax and code to make the link) is on its own page.`}),h(`div`,{children:h(_,{variant:`outlined`,color:`inherit`,href:`/import-spec/`,target:`_blank`,rel:`noopener`,children:`Team link format`})})]})})}function V(){let{params:{currentTab:e}}=k(`/doc/:currentTab`)??{params:{currentTab:``}};return d(u,{display:`flex`,flexDirection:`column`,gap:1,children:[h(j,{title:`Documentation`,actions:h(E,{color:`info`,children:`Version 3`})}),h(g,{children:h(x,{children:d(S,{container:!0,spacing:1,children:[h(S,{item:!0,xs:12,md:2,children:h(g,{bgt:`light`,sx:{height:`100%`},children:d(T,{orientation:`vertical`,value:e,"aria-label":`Documentation Navigation`,sx:{borderRight:1,borderColor:`divider`},children:[h(w,{label:`Overview`,value:``,component:F,to:``}),h(w,{label:`Key naming convention`,value:`KeyNaming`,component:F,to:`KeyNaming`}),h(w,{label:h(`code`,{children:`StatKey`}),value:`StatKey`,component:F,to:`StatKey`}),h(w,{label:h(`code`,{children:`ArtifactSetKey`}),value:`ArtifactSetKey`,component:F,to:`ArtifactSetKey`}),h(w,{label:h(`code`,{children:`CharacterKey`}),value:`CharacterKey`,component:F,to:`CharacterKey`}),h(w,{label:h(`code`,{children:`WeaponKey`}),value:`WeaponKey`,component:F,to:`WeaponKey`}),h(w,{label:h(`code`,{children:`MaterialKey`}),value:`MaterialKey`,component:F,to:`MaterialKey`}),h(w,{label:`Team links`,value:`TeamLink`,component:F,to:`TeamLink`}),h(w,{label:`Version History`,value:`VersionHistory`,component:F,to:`VersionHistory`})]})})}),h(S,{item:!0,xs:12,md:10,children:h(g,{bgt:`light`,sx:{height:`100%`},children:h(x,{children:h(L.Suspense,{fallback:h(v,{variant:`rectangular`,width:`100%`,height:600}),children:d(O,{children:[h(A,{index:!0,element:h(K,{})}),h(A,{path:`/VersionHistory`,element:h($,{})}),h(A,{path:`/MaterialKey`,element:h(Q,{})}),h(A,{path:`/ArtifactSetKey`,element:h(Y,{})}),h(A,{path:`/WeaponKey`,element:h(Z,{})}),h(A,{path:`/CharacterKey`,element:h(X,{})}),h(A,{path:`/StatKey`,element:h(J,{})}),h(A,{path:`/KeyNaming`,element:h(q,{})}),h(A,{path:`/TeamLink`,element:h(B,{})})]})})})})})]})})})]})}var H=`interface IGOOD {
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
}`;function K(){return d(f,{children:[h(p,{gutterBottom:!0,variant:`h4`,children:`Genshin Open Object Description (GOOD)`}),d(p,{gutterBottom:!0,children:[h(`strong`,{children:`GOOD`}),` is a data format description to map Genshin Data into a parsable JSON. This is intended to be a standardized format to allow Genshin developers/programmers to transfer data without needing manual conversion.`]}),h(p,{gutterBottom:!0,children:`Stellar Optimizer's database export conforms to this format. For compatibility with other GOOD tools, exports keep the source name shown in the examples below.`}),h(D,{text:H}),h(`br`,{}),h(p,{gutterBottom:!0,variant:`h4`,children:`Artifact data representation`}),h(D,{text:U}),h(`br`,{}),h(p,{gutterBottom:!0,variant:`h4`,children:`Weapon data representation`}),h(D,{text:W}),h(`br`,{}),h(p,{gutterBottom:!0,variant:`h4`,children:`Character data representation`}),h(D,{text:G})]})}function q(){return d(g,{children:[h(x,{children:h(p,{children:`Key Naming Convention`})}),h(y,{}),d(x,{children:[d(p,{gutterBottom:!0,children:[`The keys in the GOOD format, like Artifact sets, weapon keys, character keys, are all in `,h(`strong`,{children:`PascalCase`}),`. This makes the name easy to derive from the in-game text, assuming no renames occur. If a rename is needed, then the standard will have to increment versions. (Last change was in 1.2 when the Prototype weapons were renamed)`]}),d(p,{gutterBottom:!0,children:[` `,`To derive the PascalKey from a specific name, remove all symbols from the name, and Capitalize each word:`]}),d(p,{children:[h(`code`,{children:`Gladiator's Finale`}),` `,h(R.default,{sx:{verticalAlign:`bottom`}}),` `,h(`code`,{children:`GladiatorsFinale`})]}),d(p,{children:[h(`code`,{children:`Spirit Locket of Boreas`}),` `,h(R.default,{sx:{verticalAlign:`bottom`}}),` `,h(`code`,{children:`SpiritLocketOfBoreas`})]}),d(p,{children:[h(`code`,{children:`"The Catch"`}),` `,h(R.default,{sx:{verticalAlign:`bottom`}}),` `,h(`code`,{children:`TheCatch`})]})]})]})}function J(){let{t:e}=s(`statKey_gen`),t=`type StatKey\n  = ${[`hp`,`hp_`,`atk`,`atk_`,`def`,`def_`,`eleMas`,`enerRech_`,`heal_`,`critRate_`,`critDMG_`,`physical_dmg_`,`anemo_dmg_`,`geo_dmg_`,`electro_dmg_`,`hydro_dmg_`,`pyro_dmg_`,`cryo_dmg_`,`dendro_dmg_`].map(t=>`"${t}" //${e(t)}${N(t)}`).join(`
  | `)}`;return d(f,{children:[h(p,{gutterBottom:!0,variant:`h4`,children:`StatKey`}),h(D,{text:t})]})}function Y(){let{t:e}=s(`artifactNames_gen`),t=`type ArtifactSetKey\n  = ${[...new Set(o)].sort().map(t=>`"${t}" //${e(`artifactNames_gen:${t}`)}`).join(`
  | `)}`;return d(f,{children:[h(p,{gutterBottom:!0,variant:`h4`,children:`ArtifactSetKey`}),h(D,{text:t})]})}function X(){let{t:e}=s(`charNames_gen`),t=M(),{gender:r}=P(),a=`type CharacterKey\n  = ${[...new Set(i)].sort().map(i=>`"${i}" //${e(`charNames_gen:${n(t.chars.LocationToCharacterKey(i),r)}`)}`).join(`
  | `)}`;return d(f,{children:[h(p,{gutterBottom:!0,variant:`h4`,children:`CharacterKey`}),h(D,{text:a})]})}function Z(){let{t:e}=s(`weaponNames_gen`),t=`type WeaponKey\n  = ${[...new Set(r)].sort().map(t=>`"${t}" //${e(`weaponNames_gen:${t}`)}`).join(`
  | `)}`;return d(f,{children:[h(p,{gutterBottom:!0,variant:`h4`,children:`WeaponKey`}),h(D,{text:t})]})}function Q(){let{t:e}=s(`material_gen`),t=`type MaterialKey\n  = ${Object.keys(a.material).sort().map(t=>`"${t}" // ${e(`${t}.name`)}`).join(`
  | `)}`;return d(f,{children:[h(p,{gutterBottom:!0,variant:`h4`,children:`MaterialKey`}),d(p,{gutterBottom:!0,children:[`The item names are taken from the english translation, and then converted into`,` `,h(C,{component:F,to:`KeyNaming`,children:h(`code`,{children:`PascalCase`})}),`.`]}),h(D,{text:t})]})}function $(){return d(u,{display:`flex`,flexDirection:`column`,gap:2,children:[h(p,{gutterBottom:!0,variant:`h4`,children:`Version History`}),d(g,{children:[h(x,{children:h(p,{children:`Version 1`})}),h(y,{}),h(x,{children:d(p,{children:[`Created general `,h(`code`,{children:`IGOOD`}),` format with character, weapon, artifact fields.`]})})]}),d(g,{children:[h(x,{children:h(p,{children:`Version 2`})}),h(y,{}),h(x,{children:d(p,{children:[`Adds `,h(`code`,{children:`materials`}),` field to `,h(`code`,{children:`IGOOD`}),`. All other fields remain the same. V2 is backwards compatible with V1.`]})})]}),d(g,{children:[h(x,{children:h(p,{children:`Version 3`})}),h(y,{}),h(x,{children:d(p,{children:[`Adds new fields to `,h(`code`,{children:`IArtifact`}),` to represent new in-game properties, store initial rolls for reroll information, and help differentiate between 3 and 4-line starts for 5* artifacts. All other fields remain the same. V3 is backwards compatible with V2.`,h(`br`,{}),`New fields for `,h(`code`,{children:`IArtifact`}),`:`,` `,h(`code`,{children:`totalRolls, astralMark, elixirCrafted, unactivatedSubstats`}),h(`br`,{}),`New field for `,h(`code`,{children:`ISubstat`}),`: `,h(`code`,{children:`initialValue`})]})})]})]})}export{V as default};