// Cordova and Capacitor generate a Package.swift that expects the plugin's Swift product to be named like its npm package,
// but since Xcode 27.3 that name can't contain "/". This hook replaces it with the real name of the product.
// Can be removed when Cordova and Capacitor stop using the npm name.
const fs = require('fs')
const path = require('path')
const { name } = require('./package.json')
const product = name.split('/').pop()

function renameProduct(file, from, to) {
  if (fs.existsSync(file))
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(`.product(name: "${from}"`, `.product(name: "${to}"`))
}

const { CAPACITOR_ROOT_DIR, CAPACITOR_CONFIG } = process.env
if (CAPACITOR_ROOT_DIR) {
  const iosDir = path.resolve(CAPACITOR_ROOT_DIR, JSON.parse(CAPACITOR_CONFIG).ios?.path ?? 'ios')
  renameProduct(iosDir + '/App/CapApp-SPM/Package.swift', name, product)
}

module.exports = ({ hook, opts }) => {
  const file = opts.projectRoot + '/platforms/ios/packages/cordova-ios-plugins/Package.swift'
  // When removing the plugin, Cordova looks for the original name.
  if (hook === 'before_plugin_uninstall') renameProduct(file, product, name)
  else renameProduct(file, name, product)
}
