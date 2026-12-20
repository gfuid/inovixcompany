export default {
  slug: "website-google-par-nahi-dikh-rahi",
  bcat: "tech",
  badge: "Problem & Solution",
  badgeClass: "badge-rose",
  badge2: "Hinglish Guide",
  readTime: "8 min read",
  title: "Website Google Par Nahi Dikh Rahi? Indexing Check Karne Ka Simple Tarika",
  metaTitle: "Website Google Par Nahi Dikh Rahi: Kya Kare (2026 Guide) | Inovix",
  metaDescription: "Website Google par nahi dikh rahi? site: search se check kariye, Google Search Console setup, sitemap, noindex aur robots.txt galtiyan, thin content aur URL Inspection se indexing request ka simple guide.",
  keywords: "website google par nahi dikh rahi, website google me show nahi ho rahi, website index kaise kare, google search console setup hindi, sitemap submit kaise kare, noindex problem, request indexing",
  excerpt: "Website ban gayi par Google par naam se search karne par bhi nahi aati? Is guide mein step by step check kariye ki problem indexing ki hai ya ranking ki, aur use kaise theek karein.",
  statsPill: "site: check • Search Console • Sitemap • Request indexing",
  subtitle: "Google par na dikhne ke peeche aksar ek technical setting ya ek missing step hota hai. Pehle check kariye, phir theek kariye.",
  content: `
<p>"Website to live ho gayi, par Google par search karo to aati hi nahi." Yeh shikayat bahut common hai. Aksar wajah koi badi nahi hoti: kabhi Google ko website ke baare mein pata hi nahi chala, kabhi developer ne ek setting chhod di jo Google ko andar aane se rokti hai. Is guide mein hum simple steps mein dekhenge ki aapki website Google par kyun nahi dikh rahi aur kya kar sakte hain.</p>

<h2>1. Do alag problems: indexing aur ranking</h2>
<p>Pehle yeh samajhna zaroori hai:</p>
<ul>
<li><strong>Indexing:</strong> kya Google ne aapki website ke pages ko apni list mein daala hai? Agar nahi, to woh kisi bhi search mein nahi dikhegi.</li>
<li><strong>Ranking:</strong> index hone ke baad, kisi search par aapki website kaunse number par aati hai. Yeh competition aur bahut saari cheezon par depend karta hai.</li>
</ul>
<p>Yeh guide zyada tar indexing ke baare mein hai, kyunki pehle wahi theek hona chahiye.</p>

<h2>2. Pehla test: site: search</h2>
<p>Google mein yeh likh kar search kariye (apna domain daaliye):</p>
<p><strong>site:aapkidomain.com</strong></p>
<ul>
<li>Agar kuch pages dikhte hain, to website index hai. Problem ranking ki ho sakti hai.</li>
<li>Agar "koi result nahi" aata hai, to Google ne abhi tak website index nahi ki hai. Neeche ke steps follow kariye.</li>
</ul>
<p>Yeh test approximate hai, poori list nahi deta, par shuruaat ke liye kaafi hai.</p>

<h2>3. Google Search Console setup kariye</h2>
<p>Google Search Console Google ka free tool hai jo batata hai ki Google aapki website ko kaise dekh raha hai. Har business website ke liye yeh hona chahiye.</p>
<ol>
<li>Search Console mein apne Google account se login kariye.</li>
<li>Property add kariye. Domain property ke liye DNS mein ek TXT record lagana hota hai, jo domain provider ke panel se hota hai. Ya URL prefix property banake HTML tag ya file se verify kar sakte hain.</li>
<li>Verify hone ke baad data aane mein kuch din lag sakte hain.</li>
<li>Pages (indexing) report mein dekhiye ki kitne pages index hain aur baaki kyun nahi.</li>
</ol>

<h2>4. Sitemap submit kariye</h2>
<p>Sitemap ek file hoti hai jisme aapki website ke sab important pages ki list hoti hai, aam taur par <strong>/sitemap.xml</strong> par. Browser mein aapkidomain.com/sitemap.xml khol kar dekhiye ki file hai ya nahi. Agar hai, to Search Console ke Sitemaps section mein uska URL submit kariye. Agar nahi hai, to developer se banwaiye. Sitemap Google ko pages dhoondhne mein madad karta hai, index ki guarantee nahi deta.</p>

<h2>5. Sabse common galti: noindex aur robots.txt</h2>
<p>Development ke time developer aksar website ko Google se chhupa dete hain taaki adhoori site index na ho. Live karte time yeh setting hatana bhool jaate hain. Do jagah check kariye:</p>
<ul>
<li><strong>noindex tag:</strong> page ke code mein meta robots "noindex" likha ho to Google us page ko index nahi karta. WordPress mein Settings &gt; Reading mein "Discourage search engines from indexing this site" jaisa ek checkbox hota hai. Woh tick nahi hona chahiye.</li>
<li><strong>robots.txt:</strong> aapkidomain.com/robots.txt kholiye. Agar wahan "Disallow: /" likha hai to Google ko poori site crawl karne se roka ja raha hai.</li>
</ul>
<p>Yeh dono cheezein aap hamare free <a href="/tools/website-audit">website audit tool</a> se bhi jaldi check kar sakte hain.</p>

<h2>6. URL Inspection aur Request Indexing</h2>
<p>Search Console mein upar search box hota hai jise URL Inspection kehte hain. Apne home page ya kisi page ka poora URL daaliye. Google batayega ki page index hai ya nahi, aur nahi hai to kyun. Agar page theek hai to "Request indexing" button daba sakte hain. Isse Google ko signal milta hai, par index karna ya kab karna, yeh Google decide karta hai. Ek hi page ke liye baar baar request bhejne ka fayda nahi hai.</p>

<h2>7. Nayi website ko time lagta hai</h2>
<p>Agar website abhi kuch din pehle hi live hui hai, to ho sakta hai Google ne use abhi tak dekha hi na ho. Nayi site index hone mein kuch din se kuch hafte lag sakte hain. Is beech aap yeh kar sakte hain:</p>
<ul>
<li>Search Console aur sitemap setup.</li>
<li>Google Business Profile mein website link daaliye.</li>
<li>Social media pages aur directories par website ka link daaliye.</li>
</ul>

<h2>8. Thin content: page par kuch kaam ka hi nahi</h2>
<p>Agar page par sirf ek photo aur do line hain, ya content kisi aur site se copy kiya gaya hai, to Google us page ko index na karne ka faisla kar sakta hai. Search Console mein "Crawled - currently not indexed" jaisa status aksar isi taraf ishaara karta hai. Har important page par apni asli jaankari likhiye: aap kya karte ho, kahan, kaise, price ya process, aur aam sawaalon ke jawab.</p>

<h2>9. Quick checklist</h2>
<div class="article-table-wrap"><table class="article-table"><thead><tr><th>Check</th><th>Kahan dekhein</th></tr></thead><tbody>
<tr><td>Index hai ya nahi</td><td>Google mein site:aapkidomain.com</td></tr>
<tr><td>Search Console</td><td>Property verified hai, Pages report</td></tr>
<tr><td>Sitemap</td><td>/sitemap.xml khulta hai aur submit hai</td></tr>
<tr><td>noindex</td><td>Page code ya WordPress Reading setting</td></tr>
<tr><td>robots.txt</td><td>/robots.txt mein "Disallow: /" to nahi</td></tr>
<tr><td>HTTPS aur www</td><td>Site ek hi version par khule, baaki redirect hon</td></tr>
<tr><td>Content</td><td>Har page par asli, kaam ki jaankari</td></tr>
<tr><td>Speed aur mobile</td><td>Phone par jaldi khule, text padhne layak ho</td></tr>
</tbody></table></div>

<h2>10. Index ho gayi, par search mein peeche hai?</h2>
<p>To ab ranking par kaam karna hai: har service ke liye alag page, local keywords, Google Business Profile, fast website aur dheere dheere achha content. Iska koi shortcut nahi hai aur koi bhi honest agency "#1 ranking" ka vaada nahi karegi. WordPress aur React mein se kya chunein, iske liye padhiye: <a href="/blog/wordpress-vs-react-website-which-is-better">WordPress vs React website</a>.</p>

<h2>11. Khud nahi ho raha? Hum help kar sakte hain</h2>
<p>Upar ke zyada tar steps aap khud kar sakte hain. Pehle <a href="/tools/website-audit">free website audit</a> chala kar dekhiye. Agar Search Console, DNS verification ya noindex jaisi cheezein technical lag rahi hain, to Inovix Technologies, Panipat aapki website check karke bata sakti hai ki kya problem hai. Chhote fixes aur monthly dekhbhaal ke liye hamara Web Care plan ₹500/month hai, aur nayi website ₹4,999 se shuru hoti hai. Details <a href="/pricing">pricing page</a> par. WhatsApp: +91 83079 67782.</p>
`,
  faqs: [
    { q: "Nayi website Google par kitne din mein dikhti hai?", a: "Koi fixed time nahi hai. Aam taur par kuch din se kuch hafte lag sakte hain. Search Console aur sitemap setup se Google ko website dhoondhne mein madad milti hai, par kab index karna hai yeh Google decide karta hai." },
    { q: "Kaise pata karein ki website Google mein index hai?", a: "Google mein site:aapkidomain.com search kariye. Zyada sahi jaankari ke liye Google Search Console ki Pages report aur URL Inspection tool dekhiye." },
    { q: "Request indexing dabane se page turant aa jata hai?", a: "Nahi. Yeh sirf Google ko signal deta hai. Page index hoga ya nahi aur kab, yeh Google decide karta hai." },
    { q: "Website index hai par naam ke alawa kisi search mein nahi aati, kyun?", a: "Yeh ranking ka maamla hai. Har service ke liye alag page, achha content, local SEO aur Google Business Profile par kaam karna padta hai. Iske results aane mein time lagta hai aur koi guarantee nahi hoti." },
    { q: "Kya Google Search Console free hai?", a: "Haan, Google Search Console Google ka free tool hai." }
  ],
  ctaTitle: "Website Google par nahi dikh rahi?",
  ctaText: "Apni website ka link WhatsApp par bhejiye. Hum indexing aur basic settings check karke saaf bata denge kya theek karna hai.",
  waText: "Hi Sagar, meri website Google par nahi dikh rahi. Please check karke batayein.",
  related: ["wordpress-vs-react-website-which-is-better", "seo-company-in-panipat", "website-maintenance-cost-india-amc"],
  coverTitle: "Website Google Par Nahi Dikh Rahi?",
  coverKicker: "INDEXING GUIDE",
  motif: "browser"
};
