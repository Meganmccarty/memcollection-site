const TEST_BASE_URL = 'http://localhost:8080';

export default {
    eleventyExcludeFromCollections: true,
    permalink: () => (process.env.NODE_ENV === 'ci' ? '/test-sitemap.xml' : false),
    testBaseUrl: TEST_BASE_URL,
};
