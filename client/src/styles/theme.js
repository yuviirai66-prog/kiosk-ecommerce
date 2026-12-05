// All styling lives in JS so every frontend file is .js / .jsx
const css = `
:root{
  --paper:#EEF2DC; --paper-2:#E0E8C3; --card:#FBFDF3;
  --ink:#12301F; --ink-2:#3F5746;
  --tomato:#E23D25; --butter:#FFD23F; --clay:#F7B7A3; --mint:#BFE3C0;
  --r-sm:10px; --r-md:18px; --r-lg:30px;
  --hard:4px 4px 0 var(--ink); --hard-lg:7px 7px 0 var(--ink); --hard-sm:2px 2px 0 var(--ink);
  --f-display:'Bricolage Grotesque',system-ui,sans-serif;
  --f-body:'Figtree',system-ui,sans-serif;
  --f-hand:'Caveat Brush','Comic Sans MS',cursive;
  --ease:cubic-bezier(.2,.8,.2,1);
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:var(--f-body);background:var(--paper);color:var(--ink);line-height:1.6;font-size:16px;-webkit-font-smoothing:antialiased;overflow-x:hidden}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.5;
  background-image:radial-gradient(rgba(18,48,31,.13) 1px,transparent 1.4px);background-size:22px 22px}
#root{position:relative;z-index:1;min-height:100vh;display:flex;flex-direction:column}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
button{font-family:inherit;cursor:pointer}
h1,h2,h3,h4{font-family:var(--f-display);line-height:1.08;letter-spacing:-.02em;font-weight:800}
h1{font-size:clamp(2.6rem,7vw,5.6rem)}
h2{font-size:clamp(1.9rem,4vw,3rem)}
h3{font-size:1.35rem}
p{max-width:68ch}
:focus-visible{outline:3px solid var(--tomato);outline-offset:3px;border-radius:6px}
::selection{background:var(--butter)}
.container{width:min(1200px,100% - 2.5rem);margin-inline:auto}
.page{flex:1;animation:pageIn .5s var(--ease)}
.section-pad{padding:4.5rem 0}
.hand{font-family:var(--f-hand);font-size:1.5rem;color:var(--tomato);transform:rotate(-3deg);display:inline-block}
.muted{color:var(--ink-2)}
.row{display:flex;gap:1rem;align-items:center;flex-wrap:wrap}
.between{justify-content:space-between}
.stack>*+*{margin-top:1rem}
.grid-2{display:grid;grid-template-columns:repeat(2,1fr);gap:1rem}
.right{text-align:right}
.bold{font-weight:700}

/* scroll progress */
.progress{position:fixed;top:0;left:0;height:5px;background:var(--tomato);z-index:200;width:0;border-bottom:2px solid var(--ink)}

/* buttons */
.btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:.5rem;font-weight:700;border:2px solid var(--ink);border-radius:999px;
  background:var(--butter);color:var(--ink);box-shadow:var(--hard);transition:transform .15s var(--ease),box-shadow .15s var(--ease),background .2s;user-select:none;white-space:nowrap}
.btn:hover:not(:disabled){transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--ink)}
.btn:active:not(:disabled){transform:translate(4px,4px);box-shadow:0 0 0 var(--ink);animation:squish .35s var(--ease)}
.btn:disabled{opacity:.55;cursor:not-allowed}
.btn-md{padding:.75rem 1.5rem;font-size:1rem}
.btn-sm{padding:.4rem 1rem;font-size:.88rem;box-shadow:var(--hard-sm)}
.btn-lg{padding:1rem 2rem;font-size:1.15rem}
.btn-secondary{background:var(--card)}
.btn-dark{background:var(--ink);color:var(--paper)}
.btn-danger{background:var(--tomato);color:#fff}
.btn-ghost{background:transparent;box-shadow:none;border-color:transparent}
.btn-ghost:hover:not(:disabled){box-shadow:none;background:rgba(18,48,31,.08);transform:none}
.btn-block{width:100%}
.ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.65);transform:scale(0);animation:ripple .65s ease-out;pointer-events:none}
.btn-secondary .ripple,.btn-primary .ripple{background:rgba(226,61,37,.35)}
.btn-spin{width:1em;height:1em;border:3px solid currentColor;border-right-color:transparent;border-radius:50%;animation:spin .7s linear infinite}
.icon-btn{width:42px;height:42px;display:grid;place-items:center;border:2px solid var(--ink);border-radius:50%;background:var(--card);position:relative;transition:transform .15s var(--ease),background .2s;color:var(--ink)}
.icon-btn:hover{background:var(--butter);transform:rotate(-8deg) scale(1.06)}
.icon-btn:active{transform:scale(.88)}
.icon-btn svg{width:20px;height:20px}
.badge-count{position:absolute;top:-8px;right:-8px;min-width:22px;height:22px;border-radius:999px;background:var(--tomato);color:#fff;border:2px solid var(--ink);font-size:.72rem;font-weight:700;display:grid;place-items:center;animation:bump .45s var(--ease)}

/* forms */
.field{display:flex;flex-direction:column;gap:.35rem;margin-bottom:1rem}
.field label{font-weight:700;font-size:.92rem}
.input,.select,.textarea{width:100%;font:inherit;padding:.7rem 1rem;border:2px solid var(--ink);border-radius:var(--r-sm);background:var(--card);color:var(--ink);transition:box-shadow .15s,transform .15s}
.input:focus,.select:focus,.textarea:focus{outline:none;box-shadow:var(--hard-sm);transform:translate(-1px,-1px);background:#fff}
.textarea{min-height:110px;resize:vertical}
.field-error{color:var(--tomato);font-size:.85rem;font-weight:600}
.input.invalid{border-color:var(--tomato)}
.checkbox{display:flex;gap:.6rem;align-items:center;font-weight:600;cursor:pointer}
.checkbox input{width:20px;height:20px;accent-color:var(--tomato)}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 1rem}
.alert{padding:.8rem 1rem;border:2px solid var(--ink);border-radius:var(--r-sm);font-weight:600;margin-bottom:1rem;background:var(--clay)}
.alert-ok{background:var(--mint)}

/* badges */
.pill{display:inline-block;padding:.15rem .75rem;border:2px solid var(--ink);border-radius:999px;font-size:.8rem;font-weight:700;background:var(--card)}
.st-Placed{background:var(--butter)} .st-Confirmed{background:var(--mint)} .st-Shipped{background:var(--clay)} .st-Delivered{background:var(--ink);color:var(--paper)} .st-Cancelled{background:var(--tomato);color:#fff}
.st-paid{background:var(--mint)} .st-pending{background:var(--butter)} .st-failed{background:var(--tomato);color:#fff}

/* navbar */
.nav{position:sticky;top:0;z-index:100;background:var(--paper);border-bottom:2px solid var(--ink);transition:padding .3s,box-shadow .3s}
.nav.scrolled{box-shadow:0 4px 0 var(--ink)}
.nav-inner{display:flex;align-items:center;gap:1.5rem;padding:.8rem 0;transition:padding .3s}
.nav.scrolled .nav-inner{padding:.45rem 0}
.logo{font-family:var(--f-display);font-weight:800;font-size:1.7rem;letter-spacing:-.04em;display:flex;align-items:center;gap:.5rem}
.logo-mark{width:34px;height:34px;background:var(--tomato);border:2px solid var(--ink);border-radius:50% 50% 50% 8px;display:grid;place-items:center;color:#fff;font-size:1rem;transition:transform .4s var(--ease)}
.logo:hover .logo-mark{transform:rotate(360deg) scale(1.1)}
.nav-links{display:flex;gap:.3rem;margin-left:1rem}
.nav-links a{padding:.4rem .9rem;border-radius:999px;font-weight:600;border:2px solid transparent;transition:background .2s,border-color .2s}
.nav-links a:hover{background:var(--paper-2)}
.nav-links a.active{border-color:var(--ink);background:var(--butter)}
.nav-spacer{flex:1}
.nav-search{display:flex;align-items:center;border:2px solid var(--ink);border-radius:999px;background:var(--card);overflow:hidden;max-width:300px;width:100%}
.nav-search input{border:none;background:transparent;padding:.55rem 1rem;font:inherit;width:100%;outline:none}
.nav-search button{border:none;background:var(--ink);color:var(--paper);height:100%;padding:0 .9rem;display:grid;place-items:center}
.nav-search button svg{width:18px;height:18px}
.nav-actions{display:flex;gap:.7rem;align-items:center}
.menu-toggle{display:none}
.user-menu{position:relative}
.dropdown{position:absolute;right:0;top:calc(100% + 12px);min-width:210px;background:var(--card);border:2px solid var(--ink);border-radius:var(--r-md);box-shadow:var(--hard);padding:.5rem;animation:pop .25s var(--ease);transform-origin:top right}
.dropdown a,.dropdown button{display:block;width:100%;text-align:left;padding:.6rem .8rem;border:none;background:none;border-radius:var(--r-sm);font-weight:600;font-size:1rem}
.dropdown a:hover,.dropdown button:hover{background:var(--butter)}
.dropdown .who{padding:.5rem .8rem;border-bottom:2px dashed var(--ink);margin-bottom:.4rem}

/* marquee */
.marquee{background:var(--butter);border-block:2px solid var(--ink);overflow:hidden;white-space:nowrap;transform:rotate(-1.2deg);margin:0 -2vw;position:relative;z-index:2}
.marquee-track{display:inline-flex;gap:2.5rem;padding:.9rem 0;animation:marquee 28s linear infinite}
.marquee:hover .marquee-track{animation-play-state:paused}
.marquee span{font-family:var(--f-display);font-weight:800;font-size:1.3rem;display:inline-flex;align-items:center;gap:2.5rem}
.marquee svg{width:22px;height:22px;color:var(--tomato);animation:spin 6s linear infinite}

/* hero */
.hero{padding:3.5rem 0 5rem;position:relative}
.hero-grid{display:grid;grid-template-columns:1.15fr 1fr;gap:2rem;align-items:center}
.hero h1 .w{display:inline-block;opacity:0;transform:translateY(40px) rotate(4deg);animation:wordIn .8s var(--ease) forwards}
.hero p.lead{font-size:1.25rem;margin:1.5rem 0 2rem}
.hero-art{position:relative;height:520px}
.hero-blob{position:absolute;border:2px solid var(--ink);border-radius:50%}
.hero-blob.b1{width:340px;height:340px;background:var(--tomato);right:6%;top:4%;animation:floaty 7s ease-in-out infinite}
.hero-blob.b2{width:150px;height:150px;background:var(--butter);left:4%;bottom:8%;animation:floaty 5s ease-in-out infinite reverse}
.hero-blob.b3{width:70px;height:70px;background:var(--mint);right:2%;bottom:18%;animation:floaty 6s ease-in-out infinite}
.sticker-card{position:absolute;width:210px;background:var(--card);border:2px solid var(--ink);border-radius:var(--r-md);box-shadow:var(--hard);padding:.6rem;transition:transform .35s var(--ease)}
.sticker-card img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;border:2px solid var(--ink)}
.sticker-card p{font-weight:700;font-size:.9rem;margin-top:.4rem;line-height:1.2}
.sticker-card .pr{font-family:var(--f-hand);font-size:1.3rem;color:var(--tomato)}
.sticker-card.s1{left:8%;top:6%;transform:rotate(-7deg);animation:dropIn .9s .5s var(--ease) backwards}
.sticker-card.s2{right:4%;top:28%;transform:rotate(6deg);animation:dropIn .9s .7s var(--ease) backwards}
.sticker-card.s3{left:26%;bottom:0;transform:rotate(-3deg);animation:dropIn .9s .9s var(--ease) backwards}
.sticker-card:hover{transform:rotate(0) scale(1.06) translateY(-6px);z-index:5}
.spin-badge{position:absolute;right:28%;top:-4%;width:130px;height:130px;z-index:4}
.spin-badge svg{width:100%;height:100%;animation:spin 14s linear infinite}
.spin-badge .core{position:absolute;inset:32px;border-radius:50%;background:var(--ink);color:var(--butter);display:grid;place-items:center;font-family:var(--f-hand);font-size:1.7rem;text-align:center;line-height:1}

/* section heads */
.sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;margin-bottom:2.2rem;flex-wrap:wrap}

/* category tiles */
.cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:1.4rem}
.cat-tile{display:flex;flex-direction:column;justify-content:space-between;min-height:170px;padding:1.3rem;border:2px solid var(--ink);border-radius:var(--r-lg);box-shadow:var(--hard);transition:transform .3s var(--ease),box-shadow .3s var(--ease)}
.cat-tile:nth-child(4n+1){background:var(--butter);border-radius:var(--r-lg) var(--r-lg) var(--r-lg) 6px}
.cat-tile:nth-child(4n+2){background:var(--clay);border-radius:var(--r-lg) 6px var(--r-lg) var(--r-lg)}
.cat-tile:nth-child(4n+3){background:var(--mint);border-radius:6px var(--r-lg) var(--r-lg) var(--r-lg)}
.cat-tile:nth-child(4n+4){background:var(--card)}
.cat-tile:hover{transform:rotate(-2deg) translateY(-6px);box-shadow:var(--hard-lg)}
.cat-tile h3{font-size:1.5rem}
.cat-tile .go{width:44px;height:44px;border-radius:50%;border:2px solid var(--ink);background:var(--paper);display:grid;place-items:center;align-self:flex-end;transition:transform .3s var(--ease)}
.cat-tile:hover .go{transform:rotate(-45deg) scale(1.15);background:var(--tomato);color:#fff}

/* product grid & cards */
.product-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:1.6rem}
.pcard{display:flex;flex-direction:column;background:var(--card);border:2px solid var(--ink);border-radius:var(--r-md);box-shadow:var(--hard);overflow:hidden;position:relative;transition:transform .25s var(--ease),box-shadow .25s var(--ease)}
.pcard:hover{transform:translate(-3px,-3px) rotate(-.6deg);box-shadow:8px 8px 0 var(--ink)}
.pcard-img{position:relative;aspect-ratio:1/1;overflow:hidden;border-bottom:2px solid var(--ink);background:var(--paper-2)}
.pcard-img img{width:100%;height:100%;object-fit:cover;transition:transform .6s var(--ease)}
.pcard:hover .pcard-img img{transform:scale(1.1) rotate(1deg)}
.pcard-tag{position:absolute;left:10px;top:10px}
.pcard-wish{position:absolute;right:10px;top:10px}
.pcard-body{padding:1rem;display:flex;flex-direction:column;gap:.35rem;flex:1}
.pcard-cat{font-family:var(--f-hand);font-size:1.15rem;color:var(--tomato);line-height:1}
.pcard-name{font-family:var(--f-display);font-weight:700;font-size:1.1rem;line-height:1.2}
.price{font-family:var(--f-display);font-weight:800;font-size:1.3rem}
.mrp{text-decoration:line-through;color:var(--ink-2);font-weight:500;font-size:.95rem;margin-left:.4rem}
.pcard-foot{margin-top:auto;padding-top:.6rem;display:flex;justify-content:space-between;align-items:center;gap:.5rem}
.stars{display:inline-flex;gap:2px;color:var(--ink)}
.stars svg{width:16px;height:16px}
.stars .off{opacity:.2}
.heart svg{transition:transform .3s var(--ease),fill .2s}
.heart.on svg{fill:var(--tomato);color:var(--tomato);animation:heartPop .5s var(--ease)}

/* skeleton */
.skel{background:linear-gradient(100deg,var(--paper-2) 30%,var(--card) 50%,var(--paper-2) 70%);background-size:200% 100%;animation:shimmer 1.3s linear infinite;border:2px solid var(--ink);border-radius:var(--r-md)}
.skel-card{height:360px}
.loader{display:grid;place-items:center;padding:5rem 1rem}
.loader-dot{width:46px;height:46px;border:3px solid var(--ink);border-radius:50%;background:var(--butter);animation:bounce .7s ease-in-out infinite alternate}

/* empty */
.empty{text-align:center;padding:3.5rem 1rem;border:2px dashed var(--ink);border-radius:var(--r-lg);background:var(--card)}
.empty .face{font-size:3rem;display:inline-block;animation:wobble 2.5s ease-in-out infinite}
.empty h3{margin:.6rem 0 .3rem}
.empty p{margin:0 auto 1.2rem}

/* shop layout */
.shop{display:grid;grid-template-columns:260px 1fr;gap:2rem;align-items:start;padding:2.5rem 0 4rem}
.filters{position:sticky;top:90px;background:var(--card);border:2px solid var(--ink);border-radius:var(--r-md);box-shadow:var(--hard);padding:1.2rem}
.filters h4{margin:1rem 0 .5rem;font-size:1rem}
.filters h4:first-child{margin-top:0}
.chip-list{display:flex;flex-wrap:wrap;gap:.5rem}
.chip{padding:.25rem .85rem;border:2px solid var(--ink);border-radius:999px;background:var(--paper);font-weight:600;font-size:.9rem;transition:background .2s,transform .15s}
.chip:hover{background:var(--butter)}
.chip:active{transform:scale(.92)}
.chip.on{background:var(--ink);color:var(--paper)}
.toolbar{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.4rem;flex-wrap:wrap}
.filter-toggle{display:none}

/* pagination */
.pager{display:flex;justify-content:center;gap:.5rem;margin-top:2.5rem;flex-wrap:wrap}
.pager button{min-width:42px;height:42px;border:2px solid var(--ink);border-radius:12px;background:var(--card);font-weight:700;transition:transform .15s,background .2s}
.pager button:hover:not(:disabled){background:var(--butter)}
.pager button:active:not(:disabled){transform:scale(.88)}
.pager button.on{background:var(--ink);color:var(--paper)}
.pager button:disabled{opacity:.4;cursor:not-allowed}

/* product detail */
.detail{display:grid;grid-template-columns:1.05fr 1fr;gap:3rem;padding:2.5rem 0}
.gallery-main{border:2px solid var(--ink);border-radius:var(--r-lg);box-shadow:var(--hard-lg);overflow:hidden;aspect-ratio:1;background:var(--paper-2);cursor:zoom-in}
.gallery-main img{width:100%;height:100%;object-fit:cover;transition:transform .3s ease-out}
.thumbs{display:flex;gap:.8rem;margin-top:1.3rem;flex-wrap:wrap}
.thumb{width:76px;height:76px;border:2px solid var(--ink);border-radius:14px;overflow:hidden;padding:0;background:none;transition:transform .2s var(--ease)}
.thumb img{width:100%;height:100%;object-fit:cover}
.thumb.on{box-shadow:var(--hard-sm);transform:translateY(-4px) rotate(-3deg)}
.detail-info h1{font-size:clamp(2rem,4.5vw,3.3rem);margin:.4rem 0 .8rem}
.detail-price{font-family:var(--f-display);font-weight:800;font-size:2.4rem}
.qty{display:inline-flex;align-items:center;border:2px solid var(--ink);border-radius:999px;background:var(--card);overflow:hidden}
.qty button{width:40px;height:40px;border:none;background:none;display:grid;place-items:center;transition:background .2s,transform .15s}
.qty button:hover:not(:disabled){background:var(--butter)}
.qty button:active:not(:disabled){transform:scale(.8)}
.qty button svg{width:16px;height:16px}
.qty span{min-width:38px;text-align:center;font-weight:700}
.tabs{display:flex;gap:.5rem;border-bottom:2px solid var(--ink);margin:2.5rem 0 1.5rem}
.tab{padding:.6rem 1.3rem;border:2px solid var(--ink);border-bottom:none;border-radius:14px 14px 0 0;background:var(--paper-2);font-weight:700;position:relative;top:2px}
.tab.on{background:var(--butter)}
.review{padding:1rem 1.2rem;border:2px solid var(--ink);border-radius:var(--r-md);background:var(--card);margin-bottom:1rem}
.star-pick{display:flex;gap:.2rem}
.star-pick button{background:none;border:none;padding:2px;transition:transform .2s var(--ease)}
.star-pick button:hover{transform:scale(1.3) rotate(-10deg)}
.star-pick svg{width:30px;height:30px}

/* cart */
.cart-grid{display:grid;grid-template-columns:1.6fr 1fr;gap:2rem;padding:2.5rem 0 4rem;align-items:start}
.cart-item{display:grid;grid-template-columns:110px 1fr auto;gap:1.2rem;align-items:center;padding:1rem;border:2px solid var(--ink);border-radius:var(--r-md);background:var(--card);box-shadow:var(--hard-sm);margin-bottom:1.1rem;animation:slideIn .45s var(--ease) backwards}
.cart-item img{width:110px;height:110px;border-radius:14px;border:2px solid var(--ink);object-fit:cover}
.summary{position:sticky;top:96px;background:var(--butter);border:2px solid var(--ink);border-radius:var(--r-lg);box-shadow:var(--hard-lg);padding:1.6rem}
.summary .line{display:flex;justify-content:space-between;padding:.4rem 0}
.summary .total{border-top:2px dashed var(--ink);margin-top:.6rem;padding-top:.8rem;font-family:var(--f-display);font-weight:800;font-size:1.6rem}
.free-bar{height:14px;border:2px solid var(--ink);border-radius:99px;background:var(--card);overflow:hidden;margin:.5rem 0 1rem}
.free-bar i{display:block;height:100%;background:var(--tomato);transition:width .6s var(--ease)}

/* checkout */
.steps{display:flex;gap:.6rem;margin-bottom:2rem;flex-wrap:wrap}
.step{padding:.4rem 1.1rem;border:2px solid var(--ink);border-radius:999px;font-weight:700;background:var(--card);transition:background .3s}
.step.on{background:var(--ink);color:var(--paper)}
.step.done{background:var(--mint)}
.choice{display:block;padding:1rem 1.2rem;border:2px solid var(--ink);border-radius:var(--r-md);background:var(--card);margin-bottom:.9rem;cursor:pointer;transition:transform .2s var(--ease),box-shadow .2s,background .2s}
.choice:hover{transform:translate(-2px,-2px);box-shadow:var(--hard-sm)}
.choice.on{background:var(--butter);box-shadow:var(--hard-sm)}
.choice input{margin-right:.7rem;accent-color:var(--tomato)}
.demo-note{padding:.9rem 1.1rem;border:2px dashed var(--ink);border-radius:var(--r-md);background:var(--clay);font-weight:600;margin-bottom:1.2rem}

/* success */
.success{text-align:center;padding:4rem 0;position:relative;overflow:hidden}
.check-svg{width:140px;height:140px}
.check-svg circle{fill:var(--mint);stroke:var(--ink);stroke-width:3;transform-origin:center;animation:pop .6s var(--ease)}
.check-svg path{fill:none;stroke:var(--ink);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:60;animation:draw .6s .4s ease-out forwards}
.confetti{position:absolute;top:-20px;width:12px;height:18px;border:2px solid var(--ink);animation:fall linear forwards;pointer-events:none}

/* orders */
.order-card{display:grid;grid-template-columns:1fr auto;gap:1rem;padding:1.2rem 1.4rem;border:2px solid var(--ink);border-radius:var(--r-md);background:var(--card);box-shadow:var(--hard-sm);margin-bottom:1.1rem;transition:transform .2s var(--ease),box-shadow .2s}
.order-card:hover{transform:translate(-2px,-2px);box-shadow:var(--hard)}
.thumb-row{display:flex;gap:.4rem;margin:.6rem 0}
.thumb-row img{width:48px;height:48px;border-radius:10px;border:2px solid var(--ink);object-fit:cover}
.timeline{display:flex;justify-content:space-between;position:relative;margin:2rem 0}
.timeline::before{content:"";position:absolute;left:5%;right:5%;top:18px;height:4px;background:var(--ink);opacity:.2}
.t-step{position:relative;text-align:center;flex:1;font-weight:600;font-size:.9rem}
.t-dot{width:38px;height:38px;border-radius:50%;border:2px solid var(--ink);background:var(--card);margin:0 auto .4rem;display:grid;place-items:center;position:relative;z-index:1}
.t-step.done .t-dot{background:var(--mint)}
.t-step.now .t-dot{background:var(--butter);animation:pulse 1.6s infinite}
.t-dot svg{width:18px;height:18px}
.box{background:var(--card);border:2px solid var(--ink);border-radius:var(--r-md);box-shadow:var(--hard-sm);padding:1.3rem}
.two-col{display:grid;grid-template-columns:1.5fr 1fr;gap:1.6rem;align-items:start}

/* auth */
.auth{display:grid;grid-template-columns:1fr 1fr;min-height:calc(100vh - 70px)}
.auth-art{background:var(--tomato);border-right:2px solid var(--ink);display:flex;flex-direction:column;justify-content:center;padding:3rem;color:#fff;position:relative;overflow:hidden}
.auth-art h2{font-size:clamp(2.2rem,4.5vw,4rem)}
.auth-art .blob{position:absolute;border:2px solid var(--ink);border-radius:50%;background:var(--butter)}
.auth-art .blob.a{width:200px;height:200px;right:-60px;top:-50px;animation:floaty 6s ease-in-out infinite}
.auth-art .blob.b{width:120px;height:120px;left:8%;bottom:-30px;background:var(--mint);animation:floaty 5s ease-in-out infinite reverse}
.auth-form{display:flex;align-items:center;justify-content:center;padding:2.5rem 1.5rem}
.auth-card{width:min(440px,100%);background:var(--card);border:2px solid var(--ink);border-radius:var(--r-lg);box-shadow:var(--hard-lg);padding:2rem;animation:dropIn .7s var(--ease)}
.auth-card h1{font-size:2.3rem;margin-bottom:.4rem}
.demo-box{margin-top:1.3rem;padding:.8rem 1rem;border:2px dashed var(--ink);border-radius:var(--r-sm);font-size:.88rem;background:var(--paper)}

/* profile */
.profile-head{display:flex;gap:1.3rem;align-items:center;padding:2rem 0}
.avatar{width:84px;height:84px;border-radius:50% 50% 50% 10px;background:var(--tomato);color:#fff;border:2px solid var(--ink);box-shadow:var(--hard);display:grid;place-items:center;font-family:var(--f-display);font-weight:800;font-size:2.2rem}
.addr-card{padding:1rem 1.2rem;border:2px solid var(--ink);border-radius:var(--r-md);background:var(--card);margin-bottom:1rem}

/* modal + toast */
.overlay{position:fixed;inset:0;background:rgba(18,48,31,.55);display:grid;place-items:center;z-index:300;padding:1rem;animation:fade .25s}
.modal{width:min(620px,100%);max-height:90vh;overflow:auto;background:var(--card);border:2px solid var(--ink);border-radius:var(--r-lg);box-shadow:var(--hard-lg);padding:1.8rem;animation:pop .35s var(--ease)}
.modal h3{margin-bottom:1rem;font-size:1.7rem}
.modal-actions{display:flex;justify-content:flex-end;gap:.8rem;margin-top:1.2rem}
.toasts{position:fixed;right:1rem;bottom:1rem;z-index:400;display:flex;flex-direction:column;gap:.7rem;max-width:min(360px,calc(100vw - 2rem))}
.toast{padding:.8rem 1.1rem;border:2px solid var(--ink);border-radius:var(--r-md);box-shadow:var(--hard);font-weight:700;background:var(--mint);animation:toastIn .45s var(--ease);display:flex;gap:.6rem;align-items:center}
.toast.error{background:var(--clay)} .toast.info{background:var(--butter)}
.toast.out{animation:toastOut .3s forwards}

/* perks + cta + footer */
.perks{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1.4rem}
.perk{padding:1.4rem;border:2px solid var(--ink);border-radius:var(--r-md);background:var(--card);box-shadow:var(--hard-sm)}
.perk svg{width:40px;height:40px;margin-bottom:.7rem;padding:8px;border:2px solid var(--ink);border-radius:50%;background:var(--butter)}
.cta-band{background:var(--ink);color:var(--paper);border:2px solid var(--ink);border-radius:var(--r-lg);padding:3.5rem 2.5rem;display:flex;justify-content:space-between;align-items:center;gap:2rem;flex-wrap:wrap;position:relative;overflow:hidden}
.cta-band::after{content:"";position:absolute;width:260px;height:260px;border-radius:50%;background:var(--tomato);right:-70px;bottom:-110px;animation:floaty 6s ease-in-out infinite}
.footer{background:var(--ink);color:var(--paper);margin-top:4rem;padding:3.5rem 0 1.5rem}
.footer-grid{display:grid;grid-template-columns:1.5fr repeat(3,1fr);gap:2rem}
.footer h4{margin-bottom:.8rem;color:var(--butter)}
.footer a{display:block;padding:.15rem 0;opacity:.85;transition:opacity .2s,transform .2s}
.footer a:hover{opacity:1;transform:translateX(5px)}
.footer .legal{margin-top:2.5rem;padding-top:1.2rem;border-top:2px dashed rgba(238,242,220,.3);font-size:.9rem;opacity:.75}

/* 404 */
.nf{text-align:center;padding:5rem 1rem}
.nf .big{font-family:var(--f-display);font-weight:800;font-size:clamp(7rem,24vw,16rem);line-height:1;color:var(--tomato);-webkit-text-stroke:3px var(--ink);text-shadow:8px 8px 0 var(--ink);display:inline-block;animation:wobble 3s ease-in-out infinite}

/* admin */
.admin{display:grid;grid-template-columns:230px 1fr;flex:1;min-height:calc(100vh - 70px)}
.sidebar{background:var(--card);border-right:2px solid var(--ink);padding:1.4rem 1rem;position:sticky;top:70px;align-self:start;height:calc(100vh - 70px)}
.sidebar a{display:flex;gap:.7rem;align-items:center;padding:.65rem 1rem;border:2px solid transparent;border-radius:var(--r-sm);font-weight:700;margin-bottom:.35rem;transition:transform .2s var(--ease),background .2s}
.sidebar a svg{width:20px;height:20px}
.sidebar a:hover{background:var(--paper-2);transform:translateX(4px)}
.sidebar a.active{background:var(--butter);border-color:var(--ink);box-shadow:var(--hard-sm)}
.admin-main{padding:2rem;min-width:0}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1.2rem;margin:1.4rem 0 2rem}
.stat{padding:1.3rem;border:2px solid var(--ink);border-radius:var(--r-md);box-shadow:var(--hard);transition:transform .2s var(--ease)}
.stat:hover{transform:rotate(-1.5deg) translateY(-4px)}
.stat:nth-child(1){background:var(--butter)} .stat:nth-child(2){background:var(--mint)} .stat:nth-child(3){background:var(--clay)} .stat:nth-child(4){background:var(--card)}
.stat b{display:block;font-family:var(--f-display);font-size:2.4rem;line-height:1.1}
.bars{display:flex;align-items:flex-end;gap:1rem;height:190px;padding-top:1rem}
.bar-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:.4rem;height:100%;font-size:.85rem;font-weight:700;text-align:center}
.bar{width:100%;max-width:70px;border:2px solid var(--ink);border-radius:10px 10px 0 0;background:var(--tomato);transform-origin:bottom;animation:grow .9s var(--ease) backwards}
.table-wrap{overflow-x:auto;border:2px solid var(--ink);border-radius:var(--r-md);background:var(--card);box-shadow:var(--hard-sm)}
table{width:100%;border-collapse:collapse;min-width:640px}
th{background:var(--ink);color:var(--paper);text-align:left;padding:.75rem 1rem;font-family:var(--f-display);font-weight:700;font-size:.95rem}
td{padding:.7rem 1rem;border-top:2px solid rgba(18,48,31,.15);vertical-align:middle}
tr{transition:background .2s}
tbody tr:hover{background:var(--paper)}
td img{width:48px;height:48px;border-radius:10px;border:2px solid var(--ink);object-fit:cover}
.actions{display:flex;gap:.4rem}
.admin-bar{display:flex;gap:1rem;justify-content:space-between;align-items:center;margin-bottom:1.2rem;flex-wrap:wrap}
.admin-tabs-m{display:none}

/* reveal on scroll */
.reveal{opacity:0}
.reveal.in{opacity:1;animation:revUp .85s var(--ease) var(--d,0ms) backwards}
.reveal-left.in{animation-name:revLeft}
.reveal-right.in{animation-name:revRight}
.reveal-zoom.in{animation-name:revZoom}
.reveal-tilt.in{animation-name:revTilt}

@keyframes revUp{from{opacity:0;transform:translateY(46px)}}
@keyframes revLeft{from{opacity:0;transform:translateX(-60px)}}
@keyframes revRight{from{opacity:0;transform:translateX(60px)}}
@keyframes revZoom{from{opacity:0;transform:scale(.8)}}
@keyframes revTilt{from{opacity:0;transform:translateY(40px) rotate(-6deg)}}
@keyframes pageIn{from{opacity:0;transform:translateY(14px)}}
@keyframes wordIn{to{opacity:1;transform:none}}
@keyframes dropIn{from{opacity:0;transform:translateY(-60px) rotate(12deg)}}
@keyframes floaty{50%{transform:translateY(-18px) rotate(3deg)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes marquee{to{transform:translateX(-50%)}}
@keyframes ripple{to{transform:scale(2.6);opacity:0}}
@keyframes squish{40%{transform:translate(4px,4px) scale(.94,1.06)}70%{transform:translate(4px,4px) scale(1.04,.96)}}
@keyframes bump{0%{transform:scale(.3)}60%{transform:scale(1.5)}100%{transform:scale(1)}}
@keyframes heartPop{0%{transform:scale(1)}30%{transform:scale(1.6) rotate(-12deg)}60%{transform:scale(.85)}100%{transform:scale(1)}}
@keyframes pop{from{opacity:0;transform:scale(.7)}}
@keyframes fade{from{opacity:0}}
@keyframes shimmer{to{background-position:-200% 0}}
@keyframes bounce{to{transform:translateY(-26px)}}
@keyframes wobble{50%{transform:rotate(5deg) translateY(-6px)}}
@keyframes slideIn{from{opacity:0;transform:translateX(-30px)}}
@keyframes toastIn{from{opacity:0;transform:translateX(80px) scale(.9)}}
@keyframes toastOut{to{opacity:0;transform:translateX(80px)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes fall{to{transform:translateY(110vh) rotate(720deg)}}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(226,61,37,.6)}100%{box-shadow:0 0 0 14px rgba(226,61,37,0)}}
@keyframes grow{from{transform:scaleY(0)}}

/* responsive */
@media(max-width:980px){
  .hero-grid,.detail,.cart-grid,.two-col{grid-template-columns:1fr}
  .hero-art{height:430px}
  .shop{grid-template-columns:1fr}
  .filters{position:static;display:none}
  .filters.open{display:block}
  .filter-toggle{display:inline-flex}
  .auth{grid-template-columns:1fr}
  .auth-art{padding:2rem;min-height:220px;border-right:none;border-bottom:2px solid var(--ink)}
  .footer-grid{grid-template-columns:1fr 1fr}
  .summary,.sidebar{position:static}
  .admin{grid-template-columns:1fr}
  .sidebar{height:auto;display:flex;gap:.4rem;overflow-x:auto;border-right:none;border-bottom:2px solid var(--ink);padding:.8rem}
  .sidebar a{white-space:nowrap;margin:0}
}
@media(max-width:760px){
  .menu-toggle{display:grid}
  .nav-links{position:absolute;left:0;right:0;top:100%;background:var(--paper);border-bottom:2px solid var(--ink);flex-direction:column;margin:0;padding:.8rem 1.25rem;display:none}
  .nav-links.open{display:flex;animation:pageIn .3s var(--ease)}
  .nav-search{display:none}
  .form-grid,.grid-2{grid-template-columns:1fr}
  .cart-item{grid-template-columns:80px 1fr}
  .cart-item img{width:80px;height:80px}
  .cart-item>:last-child{grid-column:1/-1}
  .sticker-card{width:150px}
  .spin-badge{width:100px;height:100px}
  .spin-badge .core{inset:24px;font-size:1.2rem}
  .order-card{grid-template-columns:1fr}
  .timeline{flex-direction:column;gap:1rem;align-items:flex-start}
  .timeline::before{display:none}
  .t-step{display:flex;gap:.8rem;align-items:center;text-align:left}
  .t-dot{margin:0}
  .footer-grid{grid-template-columns:1fr}
  .section-pad{padding:3rem 0}
}
@media(prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
  .reveal{opacity:1}
  .hero h1 .w{opacity:1;transform:none}
}
`;

export default css;
