import 'package:flutter_test/flutter_test.dart';
import 'package:mohalla_app/models/provider_model.dart';

void main() {
  group('Transport Category and Type Mapping Tests', () {
    test('Mode mapping resolves correctly', () {
      String resolveTransportType(String mode) {
        final modeLower = mode.toLowerCase().trim();
        if (modeLower == 'auto') {
          return 'auto';
        } else if (modeLower == 'taxi' || modeLower == 'car') {
          return 'car';
        } else {
          return modeLower;
        }
      }

      expect(resolveTransportType('auto'), equals('auto'));
      expect(resolveTransportType('AUTO'), equals('auto'));
      expect(resolveTransportType('taxi'), equals('car'));
      expect(resolveTransportType('Taxi'), equals('car'));
      expect(resolveTransportType('car'), equals('car'));
      expect(resolveTransportType('ambulance'), equals('ambulance'));
      expect(resolveTransportType('bus'), equals('bus'));
    });

    test('ProviderModel parses transport category and services accurately', () {
      final json = {
        'id': 'p_auto1',
        'businessName': 'Arun Auto',
        'ownerName': 'Arun Auto',
        'categoryId': 'c_transport',
        'providerTypeId': 'pt_auto',
        'rating': 4.8,
        'reviewCount': 312,
        'isVerified': true,
        'active': true,
        'services': [
          {
            'id': 's_auto1',
            'providerId': 'p_auto1',
            'name': 'Auto Ride',
            'price': 85.0,
            'duration': '4 min away',
            'description': 'Quick local auto ride.',
            'active': true,
          }
        ]
      };

      final provider = ProviderModel.fromJson(json);

      expect(provider.id, equals('p_auto1'));
      expect(provider.categoryId, equals('c_transport'));
      expect(provider.providerTypeId, equals('pt_auto'));
      expect(provider.services.length, equals(1));
      expect(provider.services.first.name, equals('Auto Ride'));
      expect(provider.services.first.price, equals(85.0));
    });
  });
}
