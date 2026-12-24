import '../models/provider_model.dart';
import '../core/network/api_client.dart';

abstract class ProviderRepository {
  Future<List<ProviderModel>> getProviders({
    String? category,
    bool? verified,
    String? location,
    String? userId,
    double? latitude,
    double? longitude,
    double? radius,
    String? transportType,
    String? search,
  });
  Future<ProviderModel?> getProviderById(String id);
  Future<void> updateProviderProfile(ProviderModel provider);
  Future<List<ProviderModel>> getSavedProviders();
  Future<void> saveProvider(String providerId);
  Future<void> removeSavedProvider(String providerId);
}

class ApiProviderRepository implements ProviderRepository {
  final ApiClient _client;

  ApiProviderRepository(this._client);

  @override
  Future<List<ProviderModel>> getProviders({
    String? category,
    bool? verified,
    String? location,
    String? userId,
    double? latitude,
    double? longitude,
    double? radius,
    String? transportType,
    String? search,
  }) async {
    final Map<String, String> params = {};
    if (category != null) params['category'] = category;
    if (verified != null) params['verified'] = verified.toString();
    if (location != null) params['location'] = location;
    if (userId != null) params['userId'] = userId;
    if (latitude != null) params['latitude'] = latitude.toString();
    if (longitude != null) params['longitude'] = longitude.toString();
    if (radius != null) params['radius'] = radius.toString();
    if (transportType != null) params['transportType'] = transportType;
    if (search != null && search.isNotEmpty) {
      params['search'] = search;
    }

    final endpoint = Uri(
      path: '/providers',
      queryParameters: params.isNotEmpty ? params : null,
    ).toString();

    final response = await _client.get(endpoint);
    if (response is List) {
      return response.map((json) => ProviderModel.fromJson(json)).toList();
    }
    return [];
  }

  @override
  Future<ProviderModel?> getProviderById(String id) async {
    final response = await _client.get('/providers/$id');
    if (response != null) {
      return ProviderModel.fromJson(response);
    }
    return null;
  }

  @override
  Future<void> updateProviderProfile(ProviderModel provider) async {
    await _client.put('/providers/${provider.id}', body: provider.toJson());
  }

  @override
  Future<List<ProviderModel>> getSavedProviders() async {
    final response = await _client.get('/providers/saved');
    if (response is List) {
      return response.map((json) => ProviderModel.fromJson(json)).toList();
    }
    return [];
  }

  @override
  Future<void> saveProvider(String providerId) async {
    await _client.post('/providers/$providerId/save');
  }

  @override
  Future<void> removeSavedProvider(String providerId) async {
    await _client.delete('/providers/$providerId/save');
  }
}
