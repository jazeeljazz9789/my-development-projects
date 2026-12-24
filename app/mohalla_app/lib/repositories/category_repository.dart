import '../models/category_model.dart';
import '../core/network/api_client.dart';

abstract class CategoryRepository {
  Future<List<CategoryModel>> getCategories();
  Future<CategoryModel?> getCategoryById(String id);
  Future<void> createCategory(String name, String emoji);
  Future<void> updateCategory(String id, String name, String emoji);
  Future<void> deleteCategory(String id);
}

class ApiCategoryRepository implements CategoryRepository {
  final ApiClient _client;

  ApiCategoryRepository(this._client);

  @override
  Future<List<CategoryModel>> getCategories() async {
    final response = await _client.get('/categories');
    if (response is List) {
      return response.map((json) => CategoryModel.fromJson(json)).toList();
    }
    return [];
  }

  @override
  Future<CategoryModel?> getCategoryById(String id) async {
    final response = await _client.get('/categories/$id');
    if (response != null) {
      return CategoryModel.fromJson(response);
    }
    return null;
  }

  @override
  Future<void> createCategory(String name, String emoji) async {
    await _client.post('/categories',
        body: {'name': name, 'emoji': emoji, 'active': true});
  }

  @override
  Future<void> updateCategory(String id, String name, String emoji) async {
    await _client.put('/categories/$id',
        body: {'name': name, 'emoji': emoji, 'active': true});
  }

  @override
  Future<void> deleteCategory(String id) async {
    await _client.delete('/categories/$id');
  }
}
