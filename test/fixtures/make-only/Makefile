.PHONY: build test lint clean help

VERSION := 1.0.0

build:
	./scripts/build.sh

test: build
	./scripts/test.sh

lint:
	./scripts/lint.sh

clean:
	rm -rf out

help:
	@echo "alvos: build test lint clean"
