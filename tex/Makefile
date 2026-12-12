LATEX = xelatex
FLAGS = -interaction=nonstopmode -halt-on-error -output-directory=output

all: complete compact speakers

complete:
	mkdir -p output
	$(LATEX) $(FLAGS) -jobname="LQP workshops - complete history" LQP-workshops-complete-history.tex
	$(LATEX) $(FLAGS) -jobname="LQP workshops - complete history" LQP-workshops-complete-history.tex

compact:
	mkdir -p output
	$(LATEX) $(FLAGS) -jobname="LQP workshops - compact history" LQP-workshops-compact-history.tex
	$(LATEX) $(FLAGS) -jobname="LQP workshops - compact history" LQP-workshops-compact-history.tex

speakers:
	mkdir -p output
	$(LATEX) $(FLAGS) -jobname="LQP workshops - speaker index" LQP-workshops-speaker-index.tex
	$(LATEX) $(FLAGS) -jobname="LQP workshops - speaker index" LQP-workshops-speaker-index.tex

programmes: compact
ranking: speakers

package:
	python3 package.py

.PHONY: all complete compact speakers programmes ranking package
