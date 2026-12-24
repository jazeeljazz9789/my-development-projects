import '../models/service_model.dart';
import '../core/network/api_client.dart';

abstract class ServiceRepository {
  Future<List<ServiceModel>> getServicesByProvider(String providerId);
  Future<ServiceModel> createService(String providerId, ServiceModel service);
  Future<ServiceModel> updateService(String serviceId, ServiceModel service);
  Future<void> deleteService(String serviceId);
}

class ApiServiceRepository implements ServiceRepository {
  final ApiClient _client;

  ApiServiceRepository(this._client);

  @override
  Future<List<ServiceModel>> getServicesByProvider(String providerId) async {
    final response = await _client.get('/providers/$providerId/services');
    if (response is List) {
      return response.map((json) => ServiceModel.fromJson(json)).toList();
    }
    return [];
  }

  @override
  Future<ServiceModel> createService(
      String providerId, ServiceModel service) async {
    final response = await _client.post('/providers/$providerId/services',
        body: service.toJson());
    return ServiceModel.fromJson(response);
  }

  @override
  Future<ServiceModel> updateService(
      String serviceId, ServiceModel service) async {
    final response =
        await _client.put('/services/$serviceId', body: service.toJson());
    return ServiceModel.fromJson(response);
  }

  @override
  Future<void> deleteService(String serviceId) async {
    await _client.delete('/services/$serviceId');
  }
}
