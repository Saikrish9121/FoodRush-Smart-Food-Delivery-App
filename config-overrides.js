// This config override disables source-map-loader for leaflet to suppress source map warnings
module.exports = function override(config, env) {
  config.module.rules.forEach(rule => {
    if (rule.oneOf) {
      rule.oneOf.forEach(one => {
        if (one.use) {
          one.use = one.use.filter(
            u => !(u.loader && u.loader.includes('source-map-loader'))
          );
        }
      });
    }
  });
  return config;
};
