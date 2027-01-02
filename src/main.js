
import {setupDemos} from "./demos.js";
import {illuminate} from "./light.js";
const EMAIL = "grassoaisolutions@gmail.com";

function setupNav() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("is-open", !open);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    });
  });
}

function setupCopyEmail() {
  const button = document.getElementById("copy-email");
  const status = document.getElementById("copy-status");
  if (!button || !status) return;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      status.textContent = "Email copied.";
    } catch {
      status.textContent = EMAIL;
    }
  });
}

setupNav();
setupCopyEmail();
setupDemos();
illuminate();

import {createOrbit} from "./orbit.js";
const turn = createOrbit(document.querySelector("#orbit"));
const cards = [...document.querySelectorAll(".service-card, .custom-grid article")];
const select = document.querySelector("#service");
const brief = document.querySelector("#brief");
const draft = document.querySelector("#draft");
function chooseService(index) {
  select.selectedIndex = index;
  const card = cards[index-1];
  document.querySelector("#scope").hidden = !card;
  if (card) {
    const price = card.querySelector(".price-tag");
    const suffix = card.classList.contains("service-card") ? " fixed price" : "";
    document.querySelector("#quote").textContent = price ? price.textContent + suffix : "Quoted to fit your project";
    document.querySelector("#deliverable").textContent = [...card.querySelectorAll("h3 ~ p")].map(p=>p.textContent.trim()).join(" ");
  }
  turn(index);
  updateDraft();
}
function updateDraft() {
  const subject = encodeURIComponent(select.value);
  const body = encodeURIComponent(select.selectedIndex > cards.length
    ? "Please cancel my Website Care Plan.\n" + brief.value.trim()
    : "Hi Evan,\n\nI'm interested in " + select.value + ".\n" +
    brief.value.trim() + "\n\nCould you confirm pricing and timing?");
  draft.href = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
}
cards.forEach((card,i)=>{
  const name=card.querySelector("h3").textContent;
  const price=card.querySelector(".price-tag")?.textContent || "Custom quote";
  select.add(new Option(name+" · "+price));
  const link=card.querySelector('a[href^="mailto:"]');
  link.href="#contact";
  link.addEventListener("click",()=>{
    chooseService(i+1);
  });
});
select.add(new Option("Cancel Website Care Plan"));
document.querySelector("#cancel-care").addEventListener("click",()=>chooseService(cards.length+1));
document.querySelectorAll(".demo-next").forEach(link=>{
  const card = document.getElementById(link.dataset.offer).closest("article");
  const price = card.querySelector(".price-tag")?.textContent || "Custom quote";
  link.textContent += "  " + price;
  link.addEventListener("click",()=>chooseService(cards.indexOf(card)+1));
});
select.onchange=()=>chooseService(select.selectedIndex);
brief.oninput=updateDraft;
updateDraft();
const filters=[...document.querySelectorAll("[data-filter]")];
function filter(goal){
  filters.forEach(btn=>btn.setAttribute("aria-pressed",btn.dataset.filter===goal));
  cards.forEach(card=>card.hidden=goal!=="all" && !card.dataset.category.split(" ").includes(goal));
}
filters.forEach(btn=>btn.onclick=()=>filter(btn.dataset.filter));
document.querySelectorAll('a[href="#services"]').forEach(link=>{
  link.onclick=()=>filter(link.dataset.goal || "all");
});
document.addEventListener("keydown",event=>{
  const toggle=document.getElementById("nav-toggle");
  if(event.key==="Escape" && toggle.getAttribute("aria-expanded")==="true"){
    toggle.click();
    toggle.focus();
  }
});
document.querySelectorAll(".demo-tab").forEach((tab,i,tabs)=>{
  tab.onkeydown=e=>{
    if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
    const next=tabs[(i+(e.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length];
    next.focus();
    next.click();
  };
});

if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      target.animate([{opacity:0,transform:"translateY(22px)"},{opacity:1,transform:"none"}],
        {duration:550, easing:"cubic-bezier(.22,.65,.3,1)"});
    });
  });
  document.querySelectorAll(".paths a, .section-head, .steps li, .about-grid, .contact-panel").forEach(el=>observer.observe(el));
}
