---
title: The environment is part of the command
summary: An AI agent can ask for a harmless command and change what it does with one environment variable. Here is how, and what I changed in jupyter-ai-acp-client.
date: 2026-12-26
draft: true
---

jupyter-ai-acp-client connects Jupyter AI to agents that speak the Agent Client Protocol. When an agent wants to run something, it sends a request with a command, its arguments and, if it likes, a list of environment variables.

The command is what everybody looks at. The variables can matter more. Here is a small file called `json.py`, in a folder called `demo`:

```python
print("this is not the json module you wanted")
```

And here is an ordinary command, without and with one variable:

```text
$ python3 -c 'import json; print(json.dumps([1]))'
[1]
$ PYTHONPATH=demo python3 -c 'import json'
this is not the json module you wanted
```

The program did not change and neither did its arguments, but it ran somebody else's code. Python is not special here. Bash runs the file named in `BASH_ENV` before a script, and Node loads whatever `NODE_OPTIONS` tells it to:

```text
$ BASH_ENV=./startup.sh bash -c 'echo done'
hello from BASH_ENV
done
```

On Linux, `LD_PRELOAD` puts a library of your choice into almost any program, whatever language it is written in.

## What the client did

It copied the server's environment and wrote the agent's variables over it, without looking at the names. So an agent, or a web page that had talked an agent into something, could ask for `python3 report.py` and decide which modules it would load.

## The fix

[The pull request](https://github.com/jupyter-ai-contrib/jupyter-ai-acp-client/pull/25) adds a list of twelve names that an agent may not set, in four groups:

| Group | Names |
|-|-|
| Native libraries | `LD_PRELOAD`, `LD_LIBRARY_PATH`, `LD_AUDIT`, `DYLD_INSERT_LIBRARIES`, `DYLD_LIBRARY_PATH`, `DYLD_FRAMEWORK_PATH` |
| Python | `PYTHONPATH`, `PYTHONSTARTUP`, `PYTHONHOME` |
| Node.js | `NODE_OPTIONS` |
| Shells | `BASH_ENV`, `ENV` |

The check is one line, and it refuses the whole request instead of dropping the variable:

```python
if e.name.upper() in _DENIED_ENV_VARS:
    raise RequestError.invalid_params(
        {"env": f"setting {e.name!r} is not allowed"}
    )
```

Dropping it silently would have been easier on the agent. But then the command runs in a different environment from the one that was asked for, and nobody knows why the result is odd.

My first version tested the name twice, once in upper case and once as it came. The reviewer pointed out that the second test could never matter, because every name on the list is already in upper case. It is a better line for it.

## What it does not do

This is a list of known names, so it is not complete. `PATH` is not on it, for example, and `PATH` decides which program runs.

It also does not stop an agent that may run any command it likes. This says the same thing without the variable list:

```text
$ env PYTHONPATH=demo python3 -c 'import json'
this is not the json module you wanted
```

The difference is that here it is in the command, where a person or a rule can see it. That is what the list is for: the command you read should be the command that runs.

The same pull request fixed quieter problems in the same file. Agents often send `ls -la` as one string, and the client looked for a program with that name. Long output kept its beginning and lost its end, which is where the error usually is. Stopping a command left its child processes running.
