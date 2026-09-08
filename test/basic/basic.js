var path = require('path')
var Bootprint = require('bootprint').Bootprint

// bootprint 4 replaced the fluent `require('bootprint').load(module).build(...)`
// chain with a Bootprint instance that takes the template module and the
// configuration in its constructor and runs once.
function generate (name) {
  var input = path.join(__dirname, '../../examples/' + name)
  var targetDir = path.join('test-output', path.basename(name))
  return new Bootprint(require('../../'), {}).run(input, targetDir)
}

describe('Basic test', function () {
  this.timeout(30000)

  it('Generate output for acme.json', function () {
    return generate('acme.json')
  })
  it('Generate output for acme.yaml', function () {
    return generate('acme.yaml')
  })
})
