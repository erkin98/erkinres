// The machine the engine is told it runs on: a Linux home folder. No Node version, so libraries take their browser path.
globalThis.process ??= { env: { HOME: '/home/visitor', PATH: '/usr/local/bin:/usr/bin:/bin' }, platform: 'linux', versions: {}, cwd: () => '/home/visitor' }
