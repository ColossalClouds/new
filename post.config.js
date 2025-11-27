// postcss.config.cjs
const autoprefixer = require('autoprefixer');
const postcssPresetEnv = require('postcss-preset-env');

module.exports = {
    plugins: {
        // object form is the most compatible with Next’s loader
        'postcss-preset-env': {
            stage: 2,
            features: {
                'nesting-rules': true,
            },
        },
        autoprefixer: {},
    },
};
