import 'package:geolocator/geolocator.dart';

import '../models/location_model.dart';
import 'package:flutter/foundation.dart';
import 'package:geocoding/geocoding.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'dart:async';

enum LocationPermissionState {
  granted,
  denied,
  permanentlyDenied,
  serviceDisabled,
}

class LocationService {
  static final LocationService _instance = LocationService._internal();
  factory LocationService() => _instance;
  LocationService._internal();

  final ValueNotifier<LocationModel?> locationNotifier =
      ValueNotifier<LocationModel?>(null);

  LocationModel? get currentLocation => locationNotifier.value;

  void setCurrentLocation(LocationModel location) {
    locationNotifier.value = location;
  }

  /// Checks if location services are enabled
  Future<bool> isLocationServiceEnabled() async {
    return await Geolocator.isLocationServiceEnabled();
  }

  /// Checks current permission status without requesting
  Future<LocationPermissionState> checkPermission() async {
    bool serviceEnabled = await isLocationServiceEnabled();
    if (!serviceEnabled) {
      return LocationPermissionState.serviceDisabled;
    }

    LocationPermission permission = await Geolocator.checkPermission();
    return _mapPermission(permission);
  }

  /// Requests location permissions from the user
  Future<LocationPermissionState> requestPermission() async {
    bool serviceEnabled = await isLocationServiceEnabled();
    if (!serviceEnabled) {
      return LocationPermissionState.serviceDisabled;
    }

    LocationPermission permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }

    return _mapPermission(permission);
  }

  LocationPermissionState _mapPermission(LocationPermission permission) {
    if (permission == LocationPermission.denied) {
      return LocationPermissionState.denied;
    }
    if (permission == LocationPermission.deniedForever) {
      return LocationPermissionState.permanentlyDenied;
    }
    return LocationPermissionState.granted;
  }

  /// Opens the device app settings so the user can enable permissions
  Future<void> openSettings() async {
    await Geolocator.openAppSettings();
  }

  /// Opens device location settings
  Future<void> openLocationSettings() async {
    await Geolocator.openLocationSettings();
  }

  Future<LocationModel?> getCurrentLocation({bool forceRefresh = false}) async {
    if (!forceRefresh && locationNotifier.value != null) {
      return locationNotifier.value;
    }

    final state = await checkPermission();
    if (state != LocationPermissionState.granted) {
      return null;
    }

    try {
      bool serviceEnabled = await isLocationServiceEnabled();
      LocationPermission permission = await Geolocator.checkPermission();
      LocationAccuracyStatus accuracyStatus =
          await Geolocator.getLocationAccuracy();

      debugPrint('[MOHALLA] LOCATION SETTINGS:');
      debugPrint('serviceEnabled=$serviceEnabled');
      debugPrint('permission=$permission');
      debugPrint('accuracyStatus=$accuracyStatus');

      Position? bestPosition;
      try {
        bestPosition = await Geolocator.getLastKnownPosition();
        if (bestPosition != null) {
          debugPrint(
              '[MOHALLA] Initialized with last known position: lat=${bestPosition.latitude}, lon=${bestPosition.longitude}, acc=${bestPosition.accuracy}m');
        }
      } catch (e) {
        debugPrint('[MOHALLA] Error getting last known position: $e');
      }

      StreamSubscription<Position>? positionStream;
      final completer = Completer<Position?>();

      debugPrint('[MOHALLA] GPS STREAM STARTED');

      positionStream = Geolocator.getPositionStream(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          distanceFilter: 0,
        ),
      ).listen((Position position) {
        if (position.latitude == 0.0 && position.longitude == 0.0) return;

        debugPrint('[MOHALLA] GPS STREAM EVENT:');
        debugPrint('latitude=${position.latitude}');
        debugPrint('longitude=${position.longitude}');
        debugPrint('accuracy=${position.accuracy}m');
        debugPrint('timestamp=${position.timestamp}');

        debugPrint(
            '[MOHALLA] GPS candidate:\nlatitude=${position.latitude}\nlongitude=${position.longitude}\naccuracy=${position.accuracy}m');

        if (bestPosition == null ||
            position.accuracy < bestPosition!.accuracy) {
          bestPosition = position;
        }

        if (bestPosition!.accuracy <= 25.0) {
          if (!completer.isCompleted) {
            completer.complete(bestPosition);
          }
        }
      }, onError: (e) {
        debugPrint('Error in position stream: $e');
      });

      Future.delayed(const Duration(seconds: 8), () {
        if (!completer.isCompleted) {
          completer.complete(bestPosition);
        }
      });

      Position? position = await completer.future;
      await positionStream.cancel();

      if (position == null) {
        debugPrint(
            '[MOHALLA] Stream returned null, attempting network/medium accuracy fallback...');
        try {
          position = await Geolocator.getLastKnownPosition() ??
              await Geolocator.getCurrentPosition(
                locationSettings: const LocationSettings(
                  accuracy: LocationAccuracy.medium,
                  timeLimit: Duration(seconds: 4),
                ),
              );
        } catch (e) {
          debugPrint('[MOHALLA] Fallback position error: $e');
        }
      }

      if (position == null) {
        debugPrint(
            '[MOHALLA] Failed to acquire any valid GPS position within timeout.');
        return null;
      }

      debugPrint('[MOHALLA] GPS STREAM ENDED:');
      debugPrint('bestAccuracy=${position.accuracy}m');

      debugPrint(
          '[MOHALLA] Best GPS:\nlatitude=${position.latitude}\nlongitude=${position.longitude}\naccuracy=${position.accuracy}m');

      String? locality;
      String? city;
      String? formattedAddress;

      if (kIsWeb) {
        try {
          final uri = Uri.parse(
              'https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.latitude}&lon=${position.longitude}&zoom=18&addressdetails=1');

          final response = await http.get(uri, headers: {
            'User-Agent': 'MohallaApp/1.0 (support@mohalla.com)',
            'Accept-Language': 'en-US,en;q=0.9',
          }).timeout(const Duration(seconds: 10));

          if (response.statusCode == 200) {
            final data = json.decode(response.body);
            final address = data['address'] ?? {};
            locality = address['suburb'] ??
                address['neighbourhood'] ??
                address['city_district'];
            city = address['city'] ??
                address['town'] ??
                address['village'] ??
                address['county'];
            formattedAddress = data['display_name'];
          }
        } catch (e) {
          debugPrint('[MOHALLA] Web Geocoding error: $e');
        }
      } else {
        String? nativeLocality;
        String? nativeCity;
        String? nativeFormattedAddress;
        Placemark? nativePlacemark;

        try {
          final placemarks = await Geocoding()
              .placemarkFromCoordinates(position.latitude, position.longitude);
          if (placemarks.isNotEmpty) {
            nativePlacemark = placemarks.first;

            debugPrint('[MOHALLA] ANDROID GEOCODER:');
            debugPrint('locality=${nativePlacemark.locality}');
            debugPrint('subLocality=${nativePlacemark.subLocality}');
            debugPrint(
                'subAdministrativeArea=${nativePlacemark.subAdministrativeArea}');
            debugPrint(
                'administrativeArea=${nativePlacemark.administrativeArea}');
            debugPrint('postalCode=${nativePlacemark.postalCode}');
            debugPrint('street=${nativePlacemark.street}');

            nativeLocality = (nativePlacemark.subLocality != null &&
                    nativePlacemark.subLocality!.isNotEmpty)
                ? nativePlacemark.subLocality
                : nativePlacemark.locality;

            nativeCity = (nativePlacemark.locality != null &&
                    nativePlacemark.locality!.isNotEmpty)
                ? nativePlacemark.locality
                : (nativePlacemark.subAdministrativeArea != null &&
                        nativePlacemark.subAdministrativeArea!.isNotEmpty)
                    ? nativePlacemark.subAdministrativeArea
                    : nativePlacemark.administrativeArea;

            final Set<String> addressParts = {};
            if (nativePlacemark.street != null &&
                nativePlacemark.street!.isNotEmpty)
              addressParts.add(nativePlacemark.street!);
            if (nativePlacemark.subLocality != null &&
                nativePlacemark.subLocality!.isNotEmpty)
              addressParts.add(nativePlacemark.subLocality!);
            if (nativePlacemark.locality != null &&
                nativePlacemark.locality!.isNotEmpty)
              addressParts.add(nativePlacemark.locality!);
            if (nativePlacemark.subAdministrativeArea != null &&
                nativePlacemark.subAdministrativeArea!.isNotEmpty)
              addressParts.add(nativePlacemark.subAdministrativeArea!);
            if (nativePlacemark.administrativeArea != null &&
                nativePlacemark.administrativeArea!.isNotEmpty)
              addressParts.add(nativePlacemark.administrativeArea!);
            if (nativePlacemark.postalCode != null &&
                nativePlacemark.postalCode!.isNotEmpty)
              addressParts.add(nativePlacemark.postalCode!);
            if (nativePlacemark.country != null &&
                nativePlacemark.country!.isNotEmpty)
              addressParts.add(nativePlacemark.country!);

            if (addressParts.isNotEmpty) {
              nativeFormattedAddress = addressParts.join(', ');
            }
          }
        } catch (e) {
          debugPrint('[MOHALLA] Native Geocoding error: $e');
        }

        String? webLocality;
        String? webCity;
        String? webFormattedAddress;
        String? webVillage;
        String? webTown;
        String? webSuburb;

        try {
          final uri = Uri.parse(
              'https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.latitude}&lon=${position.longitude}&zoom=18&addressdetails=1');

          debugPrint('[MOHALLA] NOMINATIM REQUEST STARTED');

          final response = await http.get(uri, headers: {
            'User-Agent': 'MohallaApp/1.0 (support@mohalla.com)',
            'Accept-Language': 'en-US,en;q=0.9',
          }).timeout(const Duration(seconds: 5));

          debugPrint('[MOHALLA] NOMINATIM RESPONSE:');
          debugPrint('status=${response.statusCode}');
          debugPrint('result=${response.body}');

          if (response.statusCode == 200) {
            final data = json.decode(response.body);
            final address = data['address'] ?? {};

            debugPrint('[MOHALLA] WEB GEOCODER:');
            debugPrint('displayName=${data['display_name']}');
            debugPrint('city=${address['city']}');
            debugPrint('town=${address['town']}');
            debugPrint('village=${address['village']}');
            debugPrint('municipality=${address['municipality']}');
            debugPrint('suburb=${address['suburb']}');
            debugPrint('postcode=${address['postcode']}');

            webVillage = address['village'];
            webTown = address['town'];
            webSuburb = address['suburb'] ?? address['neighbourhood'];

            webLocality =
                webVillage ?? webTown ?? webSuburb ?? address['city_district'];
            webCity =
                address['city'] ?? webTown ?? webVillage ?? address['county'];
            webFormattedAddress = data['display_name'];
          }
        } catch (e) {
          debugPrint('[MOHALLA] NOMINATIM FAILED:');
          debugPrint('error=$e');
          debugPrint('[MOHALLA] Web Geocoding fallback error: $e');
        }

        debugPrint('[MOHALLA] RAW NATIVE LOCALITY: $nativeLocality');
        debugPrint('[MOHALLA] RAW WEB LOCALITY: $webLocality');

        bool nativeHasLocality =
            nativeLocality != null && nativeLocality.isNotEmpty;
        bool webHasLocality = webLocality != null && webLocality.isNotEmpty;

        // 5. & 6. & 7. Do not blindly prefer Nominatim. If native has a valid locality, prefer it.
        // If native is missing a locality but web has one, fallback to web.
        if (nativeHasLocality) {
          locality = nativeLocality;
          city = nativeCity ?? webCity;

          // Optionally, if web provides a granular suburb that is explicitly part of the native city,
          // we could use it, but to be safe and avoid conflicting results like Verkilambi replacing Thiruvithankodu,
          // we stick to the native locality when ambiguous.
        } else if (webHasLocality) {
          locality = webLocality;
          city = webCity ?? nativeCity;
        } else {
          locality = nativeCity ?? webCity;
          city = nativeCity ?? webCity;
        }

        // 9. Preserve the full formatted address separately
        formattedAddress = nativeFormattedAddress ?? webFormattedAddress;

        debugPrint('[MOHALLA] SELECTED LOCATION:');
        debugPrint('locality=$locality');
        debugPrint('city=$city');
        debugPrint('address=$formattedAddress');

        // 3. Log the final GPS latitude, longitude, and accuracy
        debugPrint(
            '[MOHALLA] FINAL GPS LOCATION: lat=${position.latitude}, lon=${position.longitude}, acc=${position.accuracy}');
      }

      locationNotifier.value = LocationModel(
        latitude: position.latitude,
        longitude: position.longitude,
        locality: locality,
        city: city,
        formattedAddress: formattedAddress,
      );

      return locationNotifier.value;
    } catch (e) {
      debugPrint('Error getting location: $e');
      return null;
    }
  }

  /// Searches for a location by name using Nominatim geocoding
  Future<List<LocationModel>> searchLocation(String query) async {
    try {
      final uri = Uri.parse(
          'https://nominatim.openstreetmap.org/search?q=${Uri.encodeComponent(query)}&format=json&addressdetails=1&limit=5');

      final response = await http.get(uri, headers: {
        'User-Agent': 'MohallaApp/1.0 (support@mohalla.com)',
        'Accept-Language': 'en-US,en;q=0.9',
      }).timeout(const Duration(seconds: 10));

      if (response.statusCode != 200) return [];

      final List data = json.decode(response.body);
      List<LocationModel> results = [];
      for (var item in data) {
        final address = item['address'] ?? {};
        results.add(LocationModel(
          latitude: double.parse(item['lat']),
          longitude: double.parse(item['lon']),
          locality: address['suburb'] ??
              address['neighbourhood'] ??
              address['city_district'],
          city: address['city'] ??
              address['town'] ??
              address['village'] ??
              address['county'],
          formattedAddress: item['display_name'],
        ));
      }
      return results;
    } catch (e) {
      debugPrint('Error searching location: $e');
      return [];
    }
  }

  /// Utility to calculate distance between two coordinates in meters
  double calculateDistanceInMeters(double startLatitude, double startLongitude,
      double endLatitude, double endLongitude) {
    return Geolocator.distanceBetween(
        startLatitude, startLongitude, endLatitude, endLongitude);
  }

  /// Utility to calculate distance in km and format it beautifully
  String formatDistance(double startLatitude, double startLongitude,
      double endLatitude, double endLongitude) {
    double distanceInMeters = calculateDistanceInMeters(
        startLatitude, startLongitude, endLatitude, endLongitude);

    if (distanceInMeters < 1000) {
      return '${distanceInMeters.toStringAsFixed(0)} m away';
    } else {
      double distanceInKm = distanceInMeters / 1000;
      return '${distanceInKm.toStringAsFixed(1)} km away';
    }
  }
}
