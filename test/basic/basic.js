var assert = require('assert')
var fs = require('fs')
var path = require('path')
var Bootprint = require('bootprint').Bootprint
var helpers = require('../../handlebars/helpers')

// bootprint 4 replaced the fluent `require('bootprint').load(module).build(...)`
// chain with a Bootprint instance that takes the template module and the
// configuration in its constructor and runs once.
function generate (name) {
  var input = path.join(__dirname, '../../examples/' + name)
  var targetDir = path.join('test-output', path.basename(name))
  return new Bootprint(require('../../'), {}).run(input, targetDir).then(function () {
    return path.join(targetDir, 'index.html')
  })
}

describe('Basic test', function () {
  this.timeout(30000)

  it('Generate output for acme.json', function () {
    return generate('acme.json').then(function (htmlPath) {
      var html = fs.readFileSync(htmlPath, 'utf8')
      assert.ok(html.indexOf('anvilId') !== -1, 'expected service metadata anvilId in output')
      assert.ok(html.indexOf('Solid Steel') !== -1, 'expected service metadata example in output')
    })
  })
  it('Generate output for acme.yaml', function () {
    return generate('acme.yaml').then(function (htmlPath) {
      var html = fs.readFileSync(htmlPath, 'utf8')
      assert.ok(html.indexOf('anvilId') !== -1, 'expected service metadata anvilId in output')
    })
  })
})

describe('Helpers', function () {
  it('sanitizes unsafe URL schemes', function () {
    assert.strictEqual(helpers['opendxl-safe-url']('https://example.com'), 'https://example.com')
    assert.strictEqual(helpers['opendxl-safe-url']('#section'), '#section')
    assert.strictEqual(helpers['opendxl-safe-url']('javascript:alert(1)'), '')
    assert.strictEqual(helpers['opendxl-safe-url']('  java\tscript:alert(1)'), '')
    assert.strictEqual(helpers['opendxl-safe-url']('data:text/html,<h1>x</h1>'), '')
  })

  it('handles non-array context in eachSortedRef', function () {
    assert.strictEqual(helpers.eachSortedRef(null, {}), '')
    assert.strictEqual(helpers.eachSortedRef(undefined, {}), '')
  })

  it('blocks prototype traversal in $ref resolution', function () {
    assert.throws(function () {
      helpers['opendxl-json-schema--resolve-ref']('#/__proto__/polluted', { data: { root: {} } })
    }, /disallowed key/)
    assert.throws(function () {
      helpers['opendxl-json-schema--resolve-ref']('#/constructor/prototype', { data: { root: {} } })
    }, /disallowed key/)
  })

  it('unescapes RFC 6901 ~1 and ~0 in normalizers', function () {
    assert.strictEqual(
      helpers['opendxl--normalize-service-request']('#/requests/~1a~01b'),
      '/a~1b'
    )
  })
})
