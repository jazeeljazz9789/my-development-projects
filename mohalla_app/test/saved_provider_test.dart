import 'package:flutter_test/flutter_test.dart';
import 'package:mohalla_app/models/provider_model.dart';

void main() {
  group('Saved Provider Model & State Tests', () {
    test('ProviderModel correctly parses isSaved from JSON', () {
      final jsonSaved = {
        'id': 'p1',
        'businessName': 'Bakery Shop',
        'ownerName': 'John Baker',
        'categoryId': 'c1',
        'isSaved': true,
      };

      final providerSaved = ProviderModel.fromJson(jsonSaved);
      expect(providerSaved.id, equals('p1'));
      expect(providerSaved.isSaved, isTrue);

      final jsonUnsaved = {
        'id': 'p2',
        'businessName': 'Salon',
        'ownerName': 'Jane Hair',
        'categoryId': 'c2',
      };

      final providerUnsaved = ProviderModel.fromJson(jsonUnsaved);
      expect(providerUnsaved.id, equals('p2'));
      expect(providerUnsaved.isSaved, isFalse);
    });

    test('ProviderModel.copyWith updates isSaved state properly', () {
      final provider = ProviderModel.fromJson({
        'id': 'p3',
        'businessName': 'Electrician',
        'ownerName': 'Bob Spark',
        'categoryId': 'c3',
        'isSaved': false,
      });

      expect(provider.isSaved, isFalse);

      final savedCopy = provider.copyWith(isSaved: true);
      expect(savedCopy.id, equals('p3'));
      expect(savedCopy.businessName, equals('Electrician'));
      expect(savedCopy.isSaved, isTrue);

      final unsavedCopy = savedCopy.copyWith(isSaved: false);
      expect(unsavedCopy.isSaved, isFalse);
    });
  });
}
