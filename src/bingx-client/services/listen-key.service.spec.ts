import { ListenKeyService } from 'bingx-api/bingx-client/services/listen-key.service';
import { BingxDeleteListenKeyEndpoint } from 'bingx-api/bingx/endpoints/bingx-delete-listen-key-endpoint';
import { BingxExtendListenKeyEndpoint } from 'bingx-api/bingx/endpoints/bingx-extend-listen-key-endpoint';
import { BingxGenerateListenKeyEndpoint } from 'bingx-api/bingx/endpoints/bingx-generate-listen-key-endpoint';
import { RequestExecutorInterface } from 'bingx-api/bingx/request-executor/request-executor.interface';
import { AccountInterface } from 'bingx-api/bingx/account/account.interface';

const mockAccount: AccountInterface = {
  getApiKey: () => 'test-api-key',
  sign: (_params) => ({ signature: 'mock-sig' } as any),
};

describe('ListenKeyService', () => {
  let service: ListenKeyService;
  let requestExecutor: jest.Mocked<RequestExecutorInterface>;

  beforeEach(() => {
    requestExecutor = {
      execute: jest.fn(),
    };
    service = new ListenKeyService(requestExecutor);
  });

  describe('generateListenKey', () => {
    it('executes BingxGenerateListenKeyEndpoint', async () => {
      const expected = { listenKey: 'test-listen-key' };
      requestExecutor.execute.mockResolvedValueOnce(expected);

      const result = await service.generateListenKey(mockAccount);

      expect(requestExecutor.execute).toHaveBeenCalledTimes(1);
      expect(requestExecutor.execute.mock.calls[0][0]).toBeInstanceOf(
        BingxGenerateListenKeyEndpoint,
      );
      expect(result).toEqual(expected);
    });
  });

  describe('extendListenKey', () => {
    it('executes BingxExtendListenKeyEndpoint with listenKey', async () => {
      requestExecutor.execute.mockResolvedValueOnce(undefined);

      await service.extendListenKey('my-listen-key', mockAccount);

      expect(requestExecutor.execute).toHaveBeenCalledTimes(1);
      const endpoint = requestExecutor.execute.mock.calls[0][0];
      expect(endpoint).toBeInstanceOf(BingxExtendListenKeyEndpoint);
      expect(endpoint.method()).toBe('put');
      expect(endpoint.path()).toBe('/openApi/user/auth/userDataStream');
    });
  });

  describe('deleteListenKey', () => {
    it('executes BingxDeleteListenKeyEndpoint with listenKey', async () => {
      requestExecutor.execute.mockResolvedValueOnce(undefined);

      await service.deleteListenKey('my-listen-key', mockAccount);

      expect(requestExecutor.execute).toHaveBeenCalledTimes(1);
      const endpoint = requestExecutor.execute.mock.calls[0][0];
      expect(endpoint).toBeInstanceOf(BingxDeleteListenKeyEndpoint);
    });

    it('uses DELETE HTTP method', async () => {
      requestExecutor.execute.mockResolvedValueOnce(undefined);

      await service.deleteListenKey('my-listen-key', mockAccount);

      const endpoint = requestExecutor.execute.mock.calls[0][0];
      expect(endpoint.method()).toBe('delete');
    });

    it('uses the correct BingX endpoint path', async () => {
      requestExecutor.execute.mockResolvedValueOnce(undefined);

      await service.deleteListenKey('my-listen-key', mockAccount);

      const endpoint = requestExecutor.execute.mock.calls[0][0];
      expect(endpoint.path()).toBe('/openApi/user/auth/userDataStream');
    });

    it('passes the listenKey in parameters', async () => {
      requestExecutor.execute.mockResolvedValueOnce(undefined);

      await service.deleteListenKey('target-listen-key', mockAccount);

      const endpoint = requestExecutor.execute.mock.calls[0][0];
      const params = endpoint.parameters().asRecord();
      expect(params).toMatchObject({ listenKey: 'target-listen-key' });
    });
  });
});
