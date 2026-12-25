---
title: The tuple that turned into None
summary: A nested Python tuple written to a shared chat document came back as None, with no error. Here is the bug and the one-line fix in jupyter-chat.
date: 2026-12-25
---

jupyter-chat keeps its messages in a shared document, so that everyone looking at the same chat sees the same thing. On the Python side, that document is handled by a library called pycrdt.

I found that pycrdt could lose data without saying so. This is the smallest version of the problem, on pycrdt 0.12.46:

```python
from pycrdt import Doc, Map

doc = Doc()
doc["data"] = data = Map()

data["selection"] = {"start": (0, 5)}
print(data.to_py())
# {'selection': {'start': None}}
```

The position `(0, 5)` is gone. There is no exception and no warning. A list in the same place works, and a tuple written directly, as in `data["start"] = (0, 5)`, at least fails loudly:

| Value written | pycrdt 0.12.46 | pycrdt 0.12.48 |
|-|-|-|
| `{"start": [0, 5]}` | kept | kept |
| `{"start": (0, 5)}` | `None` | kept, as a list |
| `(0, 5)` | `TypeError` | kept, as a list |

## Why it mattered for jupyter-chat

In jupyter-chat, an attachment can point at a selection, with a `start` and an `end`. In Python those two fields are tuples, and the code turns the attachment into a plain dictionary with `dataclasses.asdict()` before writing it. `asdict()` keeps tuples as tuples, so that is exactly the nested case above.

I don't know of anyone who lost data. Attachments were being created in the browser, where these positions are arrays. The first Python code to attach a selection would have hit it.

## The fix

I [reported it to pycrdt](https://github.com/y-crdt/pycrdt/issues/368), where it was fixed. The change in jupyter-chat was then one line, [raising the minimum version](https://github.com/jupyterlab/jupyter-chat/pull/385):

```diff
-"pycrdt>=0.12.0,<0.13.0",
+"pycrdt>=0.12.48,<0.13.0",
```

The position now comes back as a list, not a tuple. That is fine here, because the browser side of jupyter-chat expects an array anyway.

## The test that would have caught it

```python
from dataclasses import asdict

from jupyterlab_chat.models import AttachmentSelection
from pycrdt import Doc, Map


def test_selection_survives_the_document():
    doc = Doc()
    doc["data"] = data = Map()

    selection = AttachmentSelection(start=(0, 5), end=(2, 0), content="hi")
    data["selection"] = asdict(selection)

    assert data.to_py()["selection"]["start"] == [0, 5]
```

It fails on pycrdt 0.12.46 and passes on 0.12.48. An error would have shown up the first time someone ran the code. A silent `None` only shows up if a test reads the value back.
