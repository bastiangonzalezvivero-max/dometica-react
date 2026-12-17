// Nota: Si usas un Arduino Uno R4 WiFi, usa #include <WiFiS3.h>
// Si usas un ESP8266, usa #include <ESP8266WiFi.h>
// Si usas un ESP32, usa #include <WiFi.h>
#include <WiFiS3.h>

const char* ssid = "SinGarabatos";
const char* password = "PrometoNoDecirGarabatos";

WiFiServer server(80);

// Pines digitales según tu circuito en Tinkercad
const int ledSala = 8;        // Habitación 1 - Sala con Comedor (Rojo)
const int ledHabPeq = 9;      // Habitación Pequeña (Amarillo)
const int ledHabGde = 10;     // Habitación Grande (Verde)
const int ledBano = 11;       // Baño (Azul)

void setup() {
  Serial.begin(9600);

  pinMode(ledSala, OUTPUT);
  pinMode(ledHabPeq, OUTPUT);
  pinMode(ledHabGde, OUTPUT);
  pinMode(ledBano, OUTPUT);

  digitalWrite(ledSala, LOW);
  digitalWrite(ledHabPeq, LOW);
  digitalWrite(ledHabGde, LOW);
  digitalWrite(ledBano, LOW);

  // Conectar al WiFi del router principal
  Serial.print("Conectando a ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nConectado al WiFi!");
  Serial.print("IP asignada al Arduino: ");
  Serial.println(WiFi.localIP());

  server.begin();
}

void loop() {
  WiFiClient client = server.available();
  if (!client) {
    return;
  }

  // Esperar datos de la petición HTTP desde React
  while (!client.available()) {
    delay(1);
  }

  String request = client.readStringUntil('\r');
  client.flush();

  // Control independiente de cada LED
  if (request.indexOf("GET /sala/on") >= 0) {
    digitalWrite(ledSala, HIGH);
  } else if (request.indexOf("GET /sala/off") >= 0) {
    digitalWrite(ledSala, LOW);
  } else if (request.indexOf("GET /habpeq/on") >= 0) {
    digitalWrite(ledHabPeq, HIGH);
  } else if (request.indexOf("GET /habpeq/off") >= 0) {
    digitalWrite(ledHabPeq, LOW);
  } else if (request.indexOf("GET /habgde/on") >= 0) {
    digitalWrite(ledHabGde, HIGH);
  } else if (request.indexOf("GET /habgde/off") >= 0) {
    digitalWrite(ledHabGde, LOW);
  } else if (request.indexOf("GET /bano/on") >= 0) {
    digitalWrite(ledBano, HIGH);
  } else if (request.indexOf("GET /bano/off") >= 0) {
    digitalWrite(ledBano, LOW);
  }

  // Responder con encabezados CORS para permitir peticiones desde React
  client.println("HTTP/1.1 200 OK");
  client.println("Access-Control-Allow-Origin: *");
  client.println("Content-Type: text/plain");
  client.println("Connection: close");
  client.println();
  client.println("OK");
  delay(1);
}
```[cite: 1, 2]

---

### Checklist final para tu entrega en Classroom
Para asegurarte el puntaje completo, verifica que tengas listos estos puntos:
* **App React funcionando:** 4 *cards* intuitivas (Sala con Comedor, Habitación Pequeña, Habitación Grande y Baño) y temporizador de apagado programado en la Habitación 1.
* **Repositorios GitHub:** Subir el código de React y el código `.ino` de Arduino.
* **Circuito en Tinkercad:** Enlace de tu circuito corregido (cuando quieras retomamos la posición de las resistencias).
* **Video demostrativo y maqueta:** Grabar la app encendiendo/apagando cada habitación y el temporizador.
* **IP del Frontend y Autoevaluación:** Anotar la IP/URL que te da Vite (o tu red local) y responder las 3 preguntas de autoevaluación de la pauta[cite: 1].

¿Te gustaría que te ayude a redactar las respuestas de la autoevaluación o prefieres ver cómo subir los proyectos a GitHub?