from pathlib import Path
import json
from generate import esc,link,A
R=Path(__file__).resolve().parent
rows=json.loads((R/'speaker-ranking.json').read_text())['ranking'];events={w['number']:w['event_url'] for w in A}
s=r'''\documentclass[10pt,a4paper]{article}
\usepackage{lqp-style}
\hypersetup{pdftitle={LQP workshops - speaker index}}
\begin{document}
\def\CurrentWorkshop{LQP / Speaker ranking}
\Kicker{THE FIRST 53 WORKSHOPS}\Title{Speaker ranking}
\fontsize{10.5}{14}\selectfont
620 documented speaker credits across 619 talk slots, from 51 recovered programmes. All documented scientific days are counted together. A joint talk gives each speaker one credit; separately scheduled lectures count separately. Ties share a rank. Programmes 27 and 33 remain missing.\par\vspace{4mm}
Uncertain historical initials remain as printed. These are counts of scheduled talks, not independently verified delivery. Workshop numbers link to the source records.\par\vspace{5mm}
\fontsize{9.5}{12}\selectfont\renewcommand{\arraystretch}{1.35}
\begin{longtable}{@{}p{12mm}p{62mm}p{12mm}p{90mm}@{}}
\textcolor{LQPTeal}{\textbf{Rank}}&\textcolor{LQPTeal}{\textbf{Speaker}}&\textcolor{LQPTeal}{\textbf{Talks}}&\textcolor{LQPTeal}{\textbf{Workshops}}\\\hline
\endfirsthead
\textcolor{LQPTeal}{\textbf{Rank}}&\textcolor{LQPTeal}{\textbf{Speaker}}&\textcolor{LQPTeal}{\textbf{Talks}}&\textcolor{LQPTeal}{\textbf{Workshops}}\\\hline
\endhead
'''
for row in rows:
 refs=', '.join(link(events[w['number']],str(w['number'])+(' ×'+str(w['credits']) if w['credits']>1 else '')) for w in row['workshops'])
 s+=str(row['rank'])+'&'+esc(row['speaker'])+'&'+str(row['credits'])+'&'+refs+r'\\'+'\n'
s+=r'\end{longtable}\end{document}'+'\n';(R/'LQP-workshops-speaker-index.tex').write_text(s)
