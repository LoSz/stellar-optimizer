import{o as e}from"./rolldown-runtime-C0FnF6B9.js";import{u as t}from"./useTranslation-BN8wiJsN.js";import{A as n,D as r,E as i,O as a,Sn as o,ar as s,ft as c,gn as l,gr as u,hn as d,hr as f,k as p,lr as m,mr as h,or as g,pr as _,pt as v,sr as y,vn as b,w as x,xn as S,yn as C}from"./emotion-react-jsx-runtime.browser.esm-CcO0NCyO.js";var w=e(t());u(),h();var T=e(s());o(),c(),p(),a(),x(),d(),b();function E(e){return C(`MuiCircularProgress`,e)}l(`MuiCircularProgress`,[`root`,`determinate`,`indeterminate`,`colorPrimary`,`colorSecondary`,`svg`,`circle`,`circleDeterminate`,`circleIndeterminate`,`circleDisableShrink`]),y();var D=[`className`,`color`,`disableShrink`,`size`,`style`,`thickness`,`value`,`variant`],O=e=>e,k,A,j,M,N=44,P=m(k||=O`
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
`),F=m(A||=O`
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
`),I=e=>{let{classes:t,variant:n,color:i,disableShrink:a}=e,o={root:[`root`,n,`color${r(i)}`],svg:[`svg`],circle:[`circle`,`circle${r(n)}`,a&&`circleDisableShrink`]};return v(o,E,t)},L=n(`span`,{name:`MuiCircularProgress`,slot:`Root`,overridesResolver:(e,t)=>{let{ownerState:n}=e;return[t.root,t[n.variant],t[`color${r(n.color)}`]]}})(({ownerState:e,theme:t})=>f({display:`inline-block`},e.variant===`determinate`&&{transition:t.transitions.create(`transform`)},e.color!==`inherit`&&{color:(t.vars||t).palette[e.color].main}),({ownerState:e})=>e.variant===`indeterminate`&&g(j||=O`
      animation: ${0} 1.4s linear infinite;
    `,P)),R=n(`svg`,{name:`MuiCircularProgress`,slot:`Svg`,overridesResolver:(e,t)=>t.svg})({display:`block`}),z=n(`circle`,{name:`MuiCircularProgress`,slot:`Circle`,overridesResolver:(e,t)=>{let{ownerState:n}=e;return[t.circle,t[`circle${r(n.variant)}`],n.disableShrink&&t.circleDisableShrink]}})(({ownerState:e,theme:t})=>f({stroke:`currentColor`},e.variant===`determinate`&&{transition:t.transitions.create(`stroke-dashoffset`)},e.variant===`indeterminate`&&{strokeDasharray:`80px, 200px`,strokeDashoffset:0}),({ownerState:e})=>e.variant===`indeterminate`&&!e.disableShrink&&g(M||=O`
      animation: ${0} 1.4s ease-in-out infinite;
    `,F)),B=w.forwardRef(function(e,t){let n=i({props:e,name:`MuiCircularProgress`}),{className:r,color:a=`primary`,disableShrink:o=!1,size:s=40,style:c,thickness:l=3.6,value:u=0,variant:d=`indeterminate`}=n,p=_(n,D),m=f({},n,{color:a,disableShrink:o,size:s,thickness:l,value:u,variant:d}),h=I(m),g={},v={},y={};if(d===`determinate`){let e=2*Math.PI*((N-l)/2);g.strokeDasharray=e.toFixed(3),y[`aria-valuenow`]=Math.round(u),g.strokeDashoffset=`${((100-u)/100*e).toFixed(3)}px`,v.transform=`rotate(-90deg)`}return(0,T.jsx)(L,f({className:S(h.root,r),style:f({width:s,height:s},v,c),ownerState:m,ref:t,role:`progressbar`},y,p,{children:(0,T.jsx)(R,{className:h.svg,ownerState:m,viewBox:`${N/2} ${N/2} ${N} ${N}`,children:(0,T.jsx)(z,{className:h.circle,style:g,ownerState:m,cx:N,cy:N,r:(N-l)/2,fill:`none`,strokeWidth:l})})}))});export{B as t};