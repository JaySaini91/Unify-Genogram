module.exports = {
    env: {
        browser: true,
        es2021: true
    },
    extends: [
        'standard'
    ],
    parser: '@typescript-eslint/parser',
    parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module'
    },
    plugins: [
        '@typescript-eslint'
    ],
    rules: {
        indent: ['warn', 4, { SwitchCase: 1 }],
        semi: ['warn', 'always', { omitLastInOneLineBlock: true }],
        quotes: ['warn', 'single'],
        'no-trailing-spaces': ['warn', { skipBlankLines: true }],
        'space-before-function-paren': ['warn', 'never'],
        'no-unused-vars': 'off',
        '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
        'no-undef': 'off',
        camelcase: 'off',
        '@typescript-eslint/naming-convention': ['warn', { format: ['camelCase', 'UPPER_CASE'], selector: ['variable', 'function'] }],
        'prefer-const': ['warn'],
        'eol-last': ['error', 'never'],
        'no-extra-boolean-cast': ['warn'],
        'dot-notation': ['warn']
    },
    ignorePatterns: ['**/*.js', 'ts/common/common.ts', 'ts/common/pcfControlFormAdaptor.ts', 'ts/common/xrmDataService.ts', 'ts/common/xrmFormUi.ts', 'ts/deprecate/**.ts']
};