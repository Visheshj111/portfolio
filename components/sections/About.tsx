"use client";

import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import AnimatedContent from "@/components/AnimatedContent";
import { profile } from "@/lib/portfolio";

export default function About() {
  return <section id="about" className="section page-width about-section"><AnimatedContent distance={35} duration={.65} animateOpacity={false}><div className="section-heading"><span className="eyebrow">03 / The person behind the commits</span><span className="section-kicker">Always a work in progress.</span></div><div className="about-grid"><div><h2 className="section-title">Curiosity is<br />part of the stack<span>.</span></h2><p className="about-copy">I’m a third-year BCA student in Pune. I build full-stack applications and test software as a freelancer.</p><p className="muted-copy">At Codemetron, I work on systems that distribute jobs across containers. In my own projects, I’ve explored smaller questions, like how to show time passing without putting a countdown on screen.</p><a className="text-link" href={profile.github} target="_blank" rel="noreferrer">Follow the experiments <ArrowUpRight size={16} /></a></div><div className="about-notes"><div><GraduationCap size={21} /><span className="eyebrow">Currently studying</span><h3>Bachelor of Computer Applications</h3><p>Indira College of Commerce and Science · SPPU</p><div className="about-meta"><span>2024 — 2027</span><span>8.96 CGPA</span></div></div><div className="about-location"><MapPin size={20} /><div><h3>Pune, India</h3><p>Building here. Open to what’s next.</p></div><span>↗</span></div></div></div></AnimatedContent></section>;
}
