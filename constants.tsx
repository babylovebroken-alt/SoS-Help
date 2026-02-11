
export const ANDROID_KOTLIN_CODE = `
// SOSActivity.kt
package com.emergency.sos

import android.Manifest
import android.content.pm.PackageManager
import android.location.Location
import android.os.Bundle
import android.telephony.SmsManager
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationServices

class SOSActivity : AppCompatActivity() {

    private lateinit var fusedLocationClient: FusedLocationProviderClient
    private val PERMISSION_REQUEST_CODE = 100

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_sos)
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this)

        // SOS Button Click Listener
        findViewById<Button>(R.id.btnSos).setOnClickListener {
            showConfirmationDialog()
        }
    }

    private fun showConfirmationDialog() {
        AlertDialog.Builder(this)
            .setTitle("Confirm SOS")
            .setMessage("Are you sure you want to send an emergency alert to all contacts?")
            .setPositiveButton("SEND") { _, _ -> initiateSOS() }
            .setNegativeButton("CANCEL", null)
            .show()
    }

    private fun initiateSOS() {
        if (checkPermissions()) {
            fusedLocationClient.lastLocation.addOnSuccessListener { location: Location? ->
                location?.let {
                    val mapLink = "https://www.google.com/maps/search/?api=1&query=\${it.latitude},\${it.longitude}"
                    sendSmsToContacts("EMERGENCY! I need help. My location: \$mapLink")
                } ?: run {
                    Toast.makeText(this, "Unable to get location", Toast.LENGTH_LONG).show()
                }
            }
        } else {
            requestPermissions()
        }
    }

    private fun sendSmsToContacts(message: String) {
        val smsManager = SmsManager.getDefault()
        // In production, fetch contacts from Firestore
        val contacts = listOf("+1234567890") 
        for (number in contacts) {
            smsManager.sendTextMessage(number, null, message, null, null)
        }
        Toast.makeText(this, "Alert sent!", Toast.LENGTH_SHORT).show()
    }

    private fun checkPermissions() = ActivityCompat.checkSelfPermission(
        this, Manifest.permission.ACCESS_FINE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED && ActivityCompat.checkSelfPermission(
        this, Manifest.permission.SEND_SMS
    ) == PackageManager.PERMISSION_GRANTED

    private fun requestPermissions() {
        ActivityCompat.requestPermissions(
            this,
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.SEND_SMS),
            PERMISSION_REQUEST_CODE
        )
    }
}
`;

export const ANDROID_MANIFEST = `
<!-- AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.emergency.sos">

    <!-- Location permissions -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    
    <!-- SMS permissions for emergency alerts -->
    <uses-permission android:name="android.permission.SEND_SMS" />
    
    <!-- Phone call permissions (optional, user-triggered) -->
    <uses-permission android:name="android.permission.CALL_PHONE" />

    <application
        android:name=".SOSApplication"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name">
        <activity android:name=".SOSActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

export const FIRESTORE_SCHEMA = `
// Firestore Structure
{
  "users": {
    "{userId}": {
      "displayName": "String",
      "email": "String",
      "phoneNumber": "String",
      "lastLocation": "Geopoint",
      "updatedAt": "Timestamp",
      "emergencyContacts": [
        {
          "name": "String",
          "phone": "String",
          "relationship": "String"
        }
      ]
    }
  },
  "emergencyLogs": {
    "{logId}": {
      "userId": "String",
      "timestamp": "Timestamp",
      "location": "Geopoint",
      "status": "String"
    }
  }
}
`;

export const CLOUD_FUNCTIONS = `
// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.logSOSEvent = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be logged in.');
    }
    
    const { lat, lng } = data;
    const userId = context.auth.uid;

    await admin.firestore().collection('emergencyLogs').add({
        userId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        location: new admin.firestore.GeoPoint(lat, lng),
        status: 'Triggered'
    });

    return { success: true };
});
`;

export const COMPLIANCE_CHECKLIST = [
  "Privacy Policy: Must be accessible from within the app and on the store listing.",
  "Prominent Disclosure: Clearly explain why Location and SMS permissions are needed BEFORE the system prompt.",
  "Limited Use: SMS and Location must only be used for the core SOS function.",
  "Background Location: Avoid unless 'Live Tracking' is a critical feature, requires extra justification to Google.",
  "Deceptive Behavior: SOS button must not perform hidden actions.",
  "Data Safety: Encrypt all user data in transit and at rest (Firebase handles much of this)."
];
