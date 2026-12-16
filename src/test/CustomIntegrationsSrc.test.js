import Daily from '../module';

const validateCustomIntegrations = Daily.__get__('validateCustomIntegrations');

const withSrc = (src) => ({
  myApp: { label: 'My app', location: 'main', src },
});

describe('customIntegrations src validation', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(['https://example.com/app', 'HTTP://example.com/app'])(
    'accepts %s',
    (src) => {
      expect(validateCustomIntegrations(withSrc(src))).toBe(true);
    }
  );

  it.each([
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'ftp://example.com/app',
    'example.com/app',
  ])('rejects %s', (src) => {
    expect(validateCustomIntegrations(withSrc(src))).toBe(false);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('must be an http(s) URL')
    );
  });
});
