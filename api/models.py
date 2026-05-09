import os
import numpy as np
import tensorflow as tf
import cv2
from tensorflow.keras.models import Sequential, Model, load_model
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, AveragePooling2D, Dropout
from tensorflow.keras.applications import VGG16, ResNet152V2

class DiabeticModelManager:
    def __init__(self):
        self.labels = ["Cataract", "DME", "DR", "Glaucoma"]
        self.models = {
            "EfficientNet": None,
            "VGG16": None,
            "ResNet152V2": None
        }
        self.weights_paths = {
            "EfficientNet": "model/efficient_weights.hdf5",
            "VGG16": "model/vgg_weights.hdf5",
            "ResNet152V2": "model/resnet_weights.hdf5"
        }

    def build_efficient_net(self):
        # Matches legacy architecture in views.py
        model = Sequential([
            Conv2D(32, (3, 3), input_shape=(32, 32, 3), activation='relu'),
            MaxPooling2D(pool_size=(2, 2)),
            Conv2D(32, (3, 3), activation='relu'),
            MaxPooling2D(pool_size=(2, 2)),
            Flatten(),
            Dense(units=256, activation='relu'),
            Dense(units=4, activation='softmax')
        ])
        return model

    def build_vgg16(self):
        base_model = VGG16(input_shape=(32, 32, 3), include_top=False, weights=None)
        x = base_model.output
        x = AveragePooling2D(pool_size=(1, 1))(x)
        x = Flatten()(x)
        x = Dense(128, activation="relu")(x)
        x = Dropout(0.3)(x)
        predictions = Dense(4, activation="softmax")(x)
        return Model(inputs=base_model.input, outputs=predictions)

    def build_resnet(self):
        base_model = ResNet152V2(input_shape=(32, 32, 3), include_top=False, weights=None)
        x = base_model.output
        x = AveragePooling2D(pool_size=(1, 1))(x)
        x = Flatten()(x)
        x = Dense(128, activation="relu")(x)
        x = Dropout(0.3)(x)
        predictions = Dense(4, activation="softmax")(x)
        return Model(inputs=base_model.input, outputs=predictions)

    def load_all_models(self):
        print("Loading AI models into memory...")
        
        # Load EfficientNet
        try:
            self.models["EfficientNet"] = self.build_efficient_net()
            self.models["EfficientNet"].load_weights(self.weights_paths["EfficientNet"])
            print(" - EfficientNet loaded successfully.")
        except Exception as e:
            print(f" - Error loading EfficientNet: {e}")

        # Load VGG16
        try:
            self.models["VGG16"] = self.build_vgg16()
            self.models["VGG16"].load_weights(self.weights_paths["VGG16"])
            print(" - VGG16 loaded successfully.")
        except Exception as e:
            print(f" - Error loading VGG16: {e}")

        # Load ResNet
        try:
            self.models["ResNet152V2"] = self.build_resnet()
            self.models["ResNet152V2"].load_weights(self.weights_paths["ResNet152V2"])
            print(" - ResNet152V2 loaded successfully.")
        except Exception as e:
            print(f" - Error loading ResNet152V2: {e}")

    def predict(self, image_bytes, model_name="EfficientNet"):
        if model_name not in self.models or self.models[model_name] is None:
            return {"error": f"Model {model_name} not loaded"}

        # Preprocess image
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        img = cv2.resize(img, (32, 32))
        img = img.astype('float32') / 255.0
        img = np.expand_dims(img, axis=0)

        # Run inference
        preds = self.models[model_name].predict(img, verbose=0)[0]
        class_idx = np.argmax(preds)
        confidence = float(preds[class_idx])

        # Prepare detailed results
        results = {
            "prediction": self.labels[class_idx],
            "confidence": round(confidence * 100, 2),
            "all_scores": {self.labels[i]: round(float(preds[i]) * 100, 2) for i in range(len(self.labels))}
        }
        return results

    def generate_gradcam(self, image_bytes, model_name="EfficientNet"):
        if model_name not in self.models or self.models[model_name] is None:
            return None

        model = self.models[model_name]
        
        # 1. Find the last convolutional layer
        last_conv_layer_name = None
        for layer in reversed(model.layers):
            if isinstance(layer, tf.keras.layers.Conv2D):
                last_conv_layer_name = layer.name
                break
        
        if not last_conv_layer_name:
            return None

        # 2. Preprocess image
        nparr = np.frombuffer(image_bytes, np.uint8)
        original_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        img_res = cv2.resize(original_img, (32, 32))
        img_array = img_res.astype('float32') / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        # 3. Create a model that maps input to last conv layer and output
        grad_model = tf.keras.models.Model(
            [model.inputs], [model.get_layer(last_conv_layer_name).output, model.output]
        )

        # 4. Compute gradients
        with tf.GradientTape() as tape:
            last_conv_layer_output, preds = grad_model(img_array)
            class_channel = preds[:, np.argmax(preds[0])]

        grads = tape.gradient(class_channel, last_conv_layer_output)
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

        # 5. Build heatmap
        last_conv_layer_output = last_conv_layer_output[0]
        heatmap = last_conv_layer_output @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap)
        
        # Ensure heatmap is at least 2D for resizing
        if len(heatmap.shape) == 0: # Scalar case
            heatmap = tf.expand_dims(tf.expand_dims(heatmap, 0), 0)
        elif len(heatmap.shape) == 1:
            heatmap = tf.expand_dims(heatmap, 0)

        # Normalize with safety epsilon
        max_val = tf.math.reduce_max(heatmap)
        if max_val > 0:
            heatmap = tf.maximum(heatmap, 0) / max_val
        else:
            heatmap = tf.maximum(heatmap, 0)
            
        heatmap = heatmap.numpy()

        # 6. Overlay heatmap on original image
        # Ensure heatmap is a 2D numpy array for OpenCV
        if len(heatmap.shape) == 0:
            heatmap = np.array([[heatmap]])
        
        heatmap = cv2.resize(heatmap, (original_img.shape[1], original_img.shape[0]))
        heatmap = np.uint8(255 * heatmap)
        heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
        
        superimposed_img = cv2.addWeighted(original_img, 0.6, heatmap, 0.4, 0)
        
        # 7. Convert to base64
        _, buffer = cv2.imencode('.jpg', superimposed_img)
        import base64
        return base64.b64encode(buffer).decode('utf-8')
