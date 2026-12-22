/*
 * knex-dynamic-connection
 *
 * (c) Harminder Virk <virk@adonisjs.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

const { EventEmitter } = require('node:events')
const { test } = require('@japa/runner')
const mssqlDialect = require('../src/dialects/mssql.js')

class FakeConnection extends EventEmitter {
  constructor(config) {
    super()
    this.config = config
  }

  connect(callback) {
    callback()
  }
}

function acquireConnection(settings) {
  return mssqlDialect.acquireRawConnection.call({
    _driver: () => ({ Connection: FakeConnection }),
    getRuntimeConnectionSettings: async () => settings,
  })
}

test.group('mssql acquireRawConnection', () => {
  test('passes the resolved token credential to Tedious by reference', async ({ assert }) => {
    const credential = { getToken: async () => null }
    const connection = await acquireConnection({ type: 'token-credential', credential })

    assert.equal(connection.config.authentication.type, 'token-credential')
    assert.strictEqual(connection.config.authentication.options.credential, credential)
  })

  test('keeps default password authentication and hides the password', async ({ assert }) => {
    const connection = await acquireConnection({ user: 'alice', password: 'secret' })
    const { type, options } = connection.config.authentication

    assert.equal(type, 'default')
    assert.equal(options.userName, 'alice')
    assert.equal(options.password, 'secret')
    assert.notInclude(Object.keys(options), 'password')
  })
})
