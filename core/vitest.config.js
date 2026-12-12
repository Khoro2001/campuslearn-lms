export default { test: { testTimeout: 60000, hookTimeout: 120000, fileParallelism: process.env.STORE !== 'mssql' } };
