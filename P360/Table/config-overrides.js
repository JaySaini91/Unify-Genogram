/* config-overrides.js */

module.exports = function override(config, env) {
  if (env === "production") {
    config.optimization.splitChunks = {
      cacheGroups: {
        default: false,
      },
    };

    config.output.filename = "./main.js";
    config.plugins[5].options.filename = "./main.css";
  }

  return config;
};
