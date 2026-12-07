ROOT := $(CURDIR)
GO_DIR  ?= ../mibee-eye-go/internal/web/static
RS_DIR  ?= ../mibee-eye-rs/static
HUB_DIR ?= ../mibee-eye-hub/crates/web/static

.PHONY: help sync-go sync-rs sync-hub sync-notebook mock test-js

help:
	@echo "targets:"
	@echo "  sync-go       copy static/ into mibee-eye-go/internal/web/static/"
	@echo "  sync-rs       copy static/ into mibee-eye-rs/static/"
	@echo "  sync-hub      copy static/ into mibee-eye-hub/crates/web/static/"
	@echo "  sync-notebook historical alias of sync-hub"
	@echo "  mock          serve static/ against a SPEC-conformant mock API (:8090)"
	@echo "  test-js       run the node:test unit tests (Node 22+)"

# rs and Go embed the directory contents directly; clean the destination
# first so removed modules never linger in the product repos.
RS_SYNC = $(RS_DIR)/index.html $(RS_DIR)/style.css $(RS_DIR)/js

sync-rs:
	@test -d ../mibee-eye-rs || (echo "mibee-eye-rs not found"; exit 1)
	rm -rf $(RS_DIR)/js
	cp -R $(ROOT)/static/. $(RS_DIR)/
	@echo "synced -> $(RS_DIR)"

sync-go:
	@test -d ../mibee-eye-go || (echo "mibee-eye-go not found"; exit 1)
	rm -rf $(GO_DIR)/js
	cp -R $(ROOT)/static/. $(GO_DIR)/
	@echo "synced -> $(GO_DIR)"

sync-hub:
	@test -d ../mibee-eye-hub || (echo "mibee-eye-hub not found"; exit 1)
	rm -rf $(HUB_DIR)/js $(HUB_DIR)/src $(HUB_DIR)/app.js $(HUB_DIR)/app.bundle.js $(HUB_DIR)/index.template.html
	cp -R $(ROOT)/static/. $(HUB_DIR)/
	@echo "synced -> $(HUB_DIR)"

# Historical name kept so older docs and muscle memory keep working.
sync-notebook: sync-hub

mock:
	python3 tools/mock_server.py

test-js:
	node --test tests/*.test.mjs
