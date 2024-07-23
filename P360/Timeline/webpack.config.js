// webpack.config.js
const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  entry: {
    main: './src/js/timeline.js', // Entry point for JavaScript
    styles: './src/css/timeline.css' // Entry point for CSS
  },
  output: {
    filename: '[name].timeline.js', // Output JavaScript bundle file
    path: path.resolve(__dirname, 'dist') // Output directory
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader'
        ]
      }
    ]
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: '[name].timeline.css' // Output CSS bundle file
    })
  ]
};
