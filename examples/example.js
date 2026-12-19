var path = require('path');
var Bootprint = require('bootprint').Bootprint;

var schemas = {
  "acme.json": "acme_json_out",
  "acme.yaml": "acme_yaml_out",
};

for (var name in schemas) {
  new Bootprint(require('../'), {/* Any other configuration */})
    .run(path.join(__dirname, name), "target/" + schemas[name])
    .then(console.log, console.error);
}

