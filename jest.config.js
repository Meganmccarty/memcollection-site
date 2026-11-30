export default {
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    transform: {
        '^.+\\.(ts|tsx)?$': ['ts-jest', { isolatedModules: true }],
    },
    roots: ['<rootDir>/src'],
    verbose: true,
};
