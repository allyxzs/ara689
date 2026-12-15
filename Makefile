.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara689 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara689 demo

grafico:
	./bin/ara689 grafico > assets/grafico.svg

serve:
	./bin/ara689 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara689 grafico > /tmp/ara689-grafico-check.svg
	diff assets/grafico.svg /tmp/ara689-grafico-check.svg
	./bin/ara689 demo > /dev/null
	./bin/ara689 planejar exemplo/casa-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
