# Blank space shell

One shared shell. No domain content.

Host supplies title, tabs, record types, fields, records, and `onFix`. `onFix` must open the actual Muse app chat with whole space context. The shell has no in-space chat box.

Refresh appears only when `refresh.run` is a real source action. Static spaces omit it.

Every record type gets Add, Read, Edit, Delete confirm, and Undo. Row order is Delete, Edit, primary. Actions sit right. Hits are 44px. Drawn row controls are 28px.

Run tests with `node --test space-shell/tests/shell.test.mjs`.

Host still must browser test 320, 360, 390, and 430 widths, 200% text, keyboard, and real source refresh. The shell makes no PWA install, service worker, push, or offline cache claim.
