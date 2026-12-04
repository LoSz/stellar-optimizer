import{o as e}from"./rolldown-runtime-C0FnF6B9.js";import{u as t}from"./useTranslation-BN8wiJsN.js";import{A as n,Cn as r,D as i,O as a,Sn as o,T as s,_n as c,_r as l,bn as u,cr as d,gn as f,gr as p,hr as m,j as h,k as g,mr as _,mt as v,or as y,pt as b,sr as x,ur as S,yn as C}from"./CardThemed-CixpZkXC.js";var w=e(t());l(),m();var T=e(y());r(),b(),n(),g(),s(),f(),C();function E(e){return u(`MuiCircularProgress`,e)}c(`MuiCircularProgress`,[`root`,`determinate`,`indeterminate`,`colorPrimary`,`colorSecondary`,`svg`,`circle`,`circleDeterminate`,`circleIndeterminate`,`circleDisableShrink`]),d();var D=[`className`,`color`,`disableShrink`,`size`,`style`,`thickness`,`value`,`variant`],O=e=>e,k,A,j,M,N=44,P=S(k||=O`
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
`),F=S(A||=O`
  0% {
    stroke-dasharray: 1px, 200px;
    stroke-dashoffset: 0;
  }

  50% {
    stroke-dasharray: 100px, 200px;
    stroke-dashoffset: -15px;
  }

  100% {
    stroke-dasharray: 100px, 200px;
    stroke-dashoffset: -125px;
  }
`),I=e=>{let{classes:t,variant:n,color:r,disableShrink:i}=e,o={root:[`root`,n,`color${a(r)}`],svg:[`svg`],circle:[`circle`,`circle${a(n)}`,i&&`circleDisableShrink`]};return v(o,E,t)},L=h(`span`,{name:`MuiCircularProgress`,slot:`Root`,overridesResolver:(e,t)=>{let{ownerState:n}=e;return[t.root,t[n.variant],t[`color${a(n.color)}`]]}})(({ownerState:e,theme:t})=>p({display:`inline-block`},e.variant===`determinate`&&{transition:t.transitions.create(`transform`)},e.color!==`inherit`&&{color:(t.vars||t).palette[e.color].main}),({ownerState:e})=>e.variant===`indeterminate`&&x(j||=O`
      animation: ${0} 1.4s linear infinite;
    `,P)),R=h(`svg`,{name:`MuiCircularProgress`,slot:`Svg`,overridesResolver:(e,t)=>t.svg})({display:`block`}),z=h(`circle`,{name:`MuiCircularProgress`,slot:`Circle`,overridesResolver:(e,t)=>{let{ownerState:n}=e;return[t.circle,t[`circle${a(n.variant)}`],n.disableShrink&&t.circleDisableShrink]}})(({ownerState:e,theme:t})=>p({stroke:`currentColor`},e.variant===`determinate`&&{transition:t.transitions.create(`stroke-dashoffset`)},e.variant===`indeterminate`&&{strokeDasharray:`80px, 200px`,strokeDashoffset:0}),({ownerState:e})=>e.variant===`indeterminate`&&!e.disableShrink&&x(M||=O`
      animation: ${0} 1.4s ease-in-out infinite;
    `,F)),B=w.forwardRef(function(e,t){let n=i({props:e,name:`MuiCircularProgress`}),{className:r,color:a=`primary`,disableShrink:s=!1,size:c=40,style:l,thickness:u=3.6,value:d=0,variant:f=`indeterminate`}=n,m=_(n,D),h=p({},n,{color:a,disableShrink:s,size:c,thickness:u,value:d,variant:f}),g=I(h),v={},y={},b={};if(f===`determinate`){let e=2*Math.PI*((N-u)/2);v.strokeDasharray=e.toFixed(3),b[`aria-valuenow`]=Math.round(d),v.strokeDashoffset=`${((100-d)/100*e).toFixed(3)}px`,y.transform=`rotate(-90deg)`}return(0,T.jsx)(L,p({className:o(g.root,r),style:p({width:c,height:c},y,l),ownerState:h,ref:t,role:`progressbar`},b,m,{children:(0,T.jsx)(R,{className:g.svg,ownerState:h,viewBox:`${N/2} ${N/2} ${N} ${N}`,children:(0,T.jsx)(z,{className:g.circle,style:v,ownerState:h,cx:N,cy:N,r:(N-u)/2,fill:`none`,strokeWidth:u})})}))});export{B as t};