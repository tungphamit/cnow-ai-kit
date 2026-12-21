/**
 * Cấu hình Dependency Cruiser cho hệ sinh thái Cnow Monorepo
 * Tự động hóa phát hiện và ngăn chặn các vi phạm kiến trúc:
 * 1. Cấm import repository chéo giữa các domain microservice (ecom-*).
 * 2. Cấm import các file private nằm sâu bên trong module khác (deep module imports).
 * 3. Phát hiện phụ thuộc vòng tròn (circular dependencies).
 */

module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Cấm phụ thuộc vòng tròn (Circular Dependency) vì gây lỗi undefined runtime và memory leak.',
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: 'no-cross-domain-repository-mutation',
      severity: 'warn',
      comment:
        'Cảnh báo: Phát hiện import repository từ domain khác. Tuyệt đối không gọi lệnh mutate (save, update, delete) trên repository này!',
      from: {
        path: '^src/(modules|infrastructure)/([^/]+)',
      },
      to: {
        path: '^src/(modules|infrastructure)/([^/]+)',
        pathNot: '^src/(modules|infrastructure)/$1',
      },
    },
    {
      name: 'no-deep-module-imports',
      severity: 'warn',
      comment:
        'Cấm import sâu vào các file nội bộ của module khác. Hãy import qua index.ts hoặc public-api.',
      from: {
        path: '^src/modules/([^/]+)',
      },
      to: {
        path: '^src/modules/(?!$1)([^/]+)/internal/',
      },
    },
    {
      name: 'not-to-spec',
      severity: 'error',
      comment: 'Code sản phẩm không được import file test / mock / spec.',
      from: {
        path: '^(src)',
        pathNot: '\\.(spec|test)\\.(js|mjs|ts)$',
      },
      to: {
        path: '\\.(spec|test)\\.(js|mjs|ts)$',
      },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
