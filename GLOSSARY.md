# Preen Helper

A browser userscript that bridges DLsite and South-Plus mirror sites with a local **Preen** media library.

## Language

**Work Number**:
A 6- or 8-digit `RJ` identifier for a doujin audio work; normalized to `RJ` plus 8 zero-padded digits when querying **Preen**, while preserving the page's original digit length for clipboard copy.
_Avoid_: Product ID, Voice Code, BJ/VJ

**Active RJ**:
The **Work Number** targeted by the current DLsite work page: the `translation` query parameter when present (`/:rjid?translation=:id`), otherwise the path identifier.
_Avoid_: Base RJ, Original RJ

**Target RJ**:
The **Work Number** currently selected in the DLsite **Bubble** edition selector (`selectedRj`); defaults to **Active RJ** and drives South-Plus search, clipboard copy, and ASMR.one probing/opening.
_Avoid_: Current RJ, Search RJ

**Preen**:
The self-hosted doujin audio library backend that holds collected works, metadata, and user listening state.
_Avoid_: Warehouse, Kikoeru

**Held**:
A **Work Number** that currently has at least one local copy stored in **Preen**.
_Avoid_: Downloaded, Owned

**Chain-Held**:
A **Work Number** that is not directly **Held**, but another edition in its **Preen** translation or edition chain is **Held**.
_Avoid_: Related Held, Sibling Held

**Uncollected**:
A **Work Number** not present in **Preen**'s catalog.
_Avoid_: Missing, Unknown

**Mirror Site**:
Any supported South-Plus forum domain (such as `south-plus.net`, `level-plus.net`, `white-plus.net`) where **Work Numbers** are searched or previewed.
_Avoid_: Forum, BBS

**Bubble**:
The unified floating entry point and collapsible Neo-Brutalist panel where all script status, actions, and settings live.
_Avoid_: Toolbar, Modal, Widget

**Preview Card**:
The compact floating summary shown when hovering a **Work Number** on a **Mirror Site**.
_Avoid_: Tooltip, Popup
