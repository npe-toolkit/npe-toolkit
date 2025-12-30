const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  // Add path aliases
  config.resolve.alias = {
    ...config.resolve.alias,
    '@toolkit': path.resolve(__dirname, '../../lib'),
  };

  // Ensure we transpile the toolkit lib
  const babelLoaderRule = config.module.rules.find(
    rule => rule.use && rule.use.loader === 'babel-loader'
  );

  if (babelLoaderRule) {
    babelLoaderRule.include = [
      ...(Array.isArray(babelLoaderRule.include) ? babelLoaderRule.include : [babelLoaderRule.include]),
      path.resolve(__dirname, '../../lib'),
    ].filter(Boolean);
  }

  return config;
};
