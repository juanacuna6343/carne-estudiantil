let stream = null;
let capturedPhoto = null;
let isGenerating = false;
let qrCodeDataURL = null;

// Función para mostrar alertas
function showAlert(message, type = 'error') {
    const alertsContainer = document.getElementById('alerts');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alertsContainer.appendChild(alert);
    
    setTimeout(() => {
        alertsContainer.removeChild(alert);
    }, 5000);
}

// Función para iniciar la cámara
async function startCamera() {
    try {
        const video = document.getElementById('video');
        const placeholder = document.getElementById('placeholder');
        
        // Detener cámara si ya está activa
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        
        // Configuración para móviles
        const constraints = {
            video: {
                facingMode: 'user',
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        };
        
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        video.srcObject = stream;
        video.style.display = 'block';
        placeholder.style.display = 'none';
        
        showAlert('Cámara iniciada correctamente', 'success');
    } catch (error) {
        showAlert('Error al acceder a la cámara: ' + error.message);
        console.error('Error de cámara:', error);
    }
}

// Función para capturar foto
function capturePhoto() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const photoPreview = document.getElementById('photoPreview');
    
    if (!stream) {
        showAlert('Primero debes iniciar la cámara');
        return;
    }

    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    context.drawImage(video, 0, 0);
    
    // Convertir a blob y luego a data URL para mejor compatibilidad
    canvas.toBlob((blob) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            capturedPhoto = e.target.result;
            photoPreview.src = capturedPhoto;
            photoPreview.style.display = 'block';
            video.style.display = 'none';
            
            // Detener la cámara
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                stream = null;
            }
            
            showAlert('Foto capturada correctamente', 'success');
            updatePreview();
        };
        reader.readAsDataURL(blob);
    }, 'image/jpeg', 0.8);
}

// Función para cargar imagen desde archivo
function loadFromFile() {
    document.getElementById('fileInput').click();
}

// Función para manejar selección de archivo
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const photoPreview = document.getElementById('photoPreview');
            const placeholder = document.getElementById('placeholder');
            const video = document.getElementById('video');
            
            capturedPhoto = e.target.result;
            photoPreview.src = capturedPhoto;
            photoPreview.style.display = 'block';
            placeholder.style.display = 'none';
            video.style.display = 'none';
            
            // Detener cámara si está activa
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                stream = null;
            }
            
            showAlert('Imagen cargada correctamente', 'success');
            updatePreview();
        };
        reader.readAsDataURL(file);
    } else {
        showAlert('Por favor selecciona un archivo de imagen válido');
    }
    // Limpiar el input para permitir seleccionar el mismo archivo otra vez
    event.target.value = '';
}

// Función para limpiar foto
function clearPhoto() {
    const video = document.getElementById('video');
    const photoPreview = document.getElementById('photoPreview');
    const placeholder = document.getElementById('placeholder');
    
    capturedPhoto = null;
    photoPreview.style.display = 'none';
    video.style.display = 'none';
    placeholder.style.display = 'block';
    
    // Detener cámara si está activa
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    
    showAlert('Fotografía eliminada', 'success');
    updatePreview();
}

// Función para generar código QR - MEJORADA para móviles
function generateQRCode() {
    const nombres = document.getElementById('nombres').value;
    const apellidos = document.getElementById('apellidos').value;
    const documento = document.getElementById('documento').value;
    const programa = document.getElementById('programa').value;
    const codigo = document.getElementById('codigo').value;
    const semestre = document.getElementById('semestre').options[document.getElementById('semestre').selectedIndex].text;
    
    // Crear texto para el código QR
    const qrText = `UNIMINUTO\nCarnet Estudiantil\n\n${nombres} ${apellidos}\nDocumento: ${documento}\nCódigo: ${codigo}\nPrograma: ${programa}\nSemestre: ${semestre}`;
    
    // Generar código QR
    const qrCanvas = document.getElementById('qrCanvas');
    
    // Limpiar canvas primero para evitar problemas en móviles
    const context = qrCanvas.getContext('2d');
    context.clearRect(0, 0, qrCanvas.width, qrCanvas.height);
    
    // Detectar si es móvil
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    // Ajustar tamaño del canvas para dispositivos móviles
    if (isMobile) {
        qrCanvas.width = 100;
        qrCanvas.height = 100;
    } else {
        qrCanvas.width = 80;
        qrCanvas.height = 80;
    }
    
    // Generar el código QR
    try {
        QRCode.toCanvas(qrCanvas, qrText, {
            width: isMobile ? 90 : 70,
            margin: 1,
            color: {
                dark: '#003366',
                light: '#ffffff'
            }
        }, function(error) {
            if (error) {
                console.error('Error generando QR:', error);
                showAlert('Error generando código QR');
                return;
            }
            
            // Ocultar QR estático y mostrar el generado
            document.getElementById('static-qr').style.display = 'none';
            qrCanvas.style.display = 'block';
            
            // Guardar data URL para el PDF
            qrCodeDataURL = qrCanvas.toDataURL('image/png');
            
            // Redimensionar para vista previa en móviles
            if (isMobile) {
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = 40;
                tempCanvas.height = 40;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(qrCanvas, 0, 0, 40, 40);
                
                // Limpiar y redimensionar el canvas original
                const ctx = qrCanvas.getContext('2d');
                qrCanvas.width = 40;
                qrCanvas.height = 40;
                ctx.drawImage(tempCanvas, 0, 0);
            }
        });
    } catch (error) {
        console.error('Error en generación QR:', error);
        showAlert('Error al generar el código QR');
    }
}

// Función para actualizar preview del carnet
function updatePreview() {
    const preview = document.getElementById('preview-carnet');
    const previewPhoto = document.getElementById('preview-photo');
    
    // Actualizar datos
    document.getElementById('preview-nombres').textContent = document.getElementById('nombres').value || 'N/A';
    document.getElementById('preview-apellidos').textContent = document.getElementById('apellidos').value || 'N/A';
    document.getElementById('preview-documento').textContent = document.getElementById('documento').value || 'N/A';
    document.getElementById('preview-codigo').textContent = document.getElementById('codigo').value || 'N/A';
    document.getElementById('preview-programa').textContent = document.getElementById('programa').value || 'N/A';
    document.getElementById('preview-semestre').textContent = document.getElementById('semestre').options[document.getElementById('semestre').selectedIndex].text || 'N/A';
    
    // Actualizar foto
    if (capturedPhoto) {
        previewPhoto.style.backgroundImage = `url(${capturedPhoto})`;
        previewPhoto.style.backgroundSize = 'cover';
        previewPhoto.style.backgroundPosition = 'center';
    } else {
        previewPhoto.style.backgroundImage = 'none';
    }
    
    // Generar código QR si hay datos suficientes
    if (document.getElementById('nombres').value && 
        document.getElementById('apellidos').value && 
        document.getElementById('documento').value) {
        // Pequeño retraso para asegurar que el DOM esté listo
        setTimeout(generateQRCode, 100);
    } else {
        // Ocultar QR generado y mostrar el estático
        document.getElementById('static-qr').style.display = 'block';
        document.getElementById('qrCanvas').style.display = 'none';
    }
    
    preview.style.display = 'block';
}

// Función para validar datos
function validateData() {
    const nombres = document.getElementById('nombres').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const documento = document.getElementById('documento').value.trim();
    const programa = document.getElementById('programa').value.trim();
    const codigo = document.getElementById('codigo').value.trim();
    
    if (!nombres || !apellidos || !documento || !programa || !codigo) {
        showAlert('Por favor completa todos los campos obligatorios (*)');
        return false;
    }
    
    if (!capturedPhoto) {
        showAlert('Por favor captura o carga una fotografía');
        return false;
    }
    
    return true;
}

// Función para generar PDF
async function generatePDF() {
    if (isGenerating) return;
    
    if (!validateData()) {
        return;
    }
    
    isGenerating = true;
    const button = document.querySelector('.btn-generate');
    const originalText = button.innerHTML;
    button.innerHTML = '<span class="loading"></span> GENERANDO...';
    button.disabled = true;
    
    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        // Obtener datos
        const nombres = document.getElementById('nombres').value.toUpperCase();
        const apellidos = document.getElementById('apellidos').value.toUpperCase();
        const documento = document.getElementById('documento').value;
        const programa = document.getElementById('programa').value;
        const codigo = document.getElementById('codigo').value;
        const semestre = document.getElementById('semestre').options[document.getElementById('semestre').selectedIndex].text;
        
        // Configuración del carnet
        const carnetWidth = 85.6;  // Tamaño estándar ISO/IEC 7810 ID-1
        const carnetHeight = 53.98;
        const x = (210 - carnetWidth) / 2;  // Centrar en A4
        const y = 50;
        
        // Fondo del carnet
        pdf.setFillColor(255, 255, 255);
        pdf.rect(x, y, carnetWidth, carnetHeight, 'F');
        
        // Borde azul
        pdf.setDrawColor(0, 51, 102);
        pdf.setLineWidth(0.5);
        pdf.rect(x + 1, y + 1, carnetWidth - 2, carnetHeight - 2);
        
        // Logo UNIMINUTO (rectángulo azul con texto)
        pdf.setFillColor(0, 51, 102);
        pdf.rect(x + 3, y + 3, 25, 12, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(6);
        pdf.setFont('helvetica', 'bold');
        pdf.text('UNIMINUTO', x + 4, y + 8);
        pdf.text('UNIVERSIDAD', x + 4, y + 11);
        pdf.text('COLOMBIA', x + 4, y + 14);
        
        // Título del carnet
        pdf.setTextColor(0, 51, 102);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text('CARNET ESTUDIANTIL', x + 30, y + 8);
        
        pdf.setFontSize(6);
        pdf.setFont('helvetica', 'normal');
        pdf.text('CORPORACIÓN UNIVERSITARIA MINUTO DE DIOS', x + 30, y + 12);
        
        // Agregar fotografía
        if (capturedPhoto) {
            try {
                pdf.addImage(capturedPhoto, 'JPEG', x + 5, y + 18, 18, 18);
                // Marco para la foto
                pdf.setDrawColor(0, 0, 0);
                pdf.setLineWidth(0.2);
                pdf.rect(x + 5, y + 18, 18, 18);
            } catch (error) {
                console.error('Error agregando foto:', error);
            }
        }
        
        // Información del estudiante
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(7);
        pdf.setFont('helvetica', 'bold');
        
        // Nombres
        pdf.text('NOMBRES:', x + 26, y + 22);
        pdf.setFont('helvetica', 'normal');
        pdf.text(nombres, x + 26, y + 25);
        
        // Apellidos
        pdf.setFont('helvetica', 'bold');
        pdf.text('APELLIDOS:', x + 26, y + 29);
        pdf.setFont('helvetica', 'normal');
        pdf.text(apellidos, x + 26, y + 32);
        
        // Documento
        pdf.setFont('helvetica', 'bold');
        pdf.text('DOCUMENTO:', x + 5, y + 40);
        pdf.setFont('helvetica', 'normal');
        pdf.text(documento, x + 22, y + 40);
        
        // Código estudiante
        pdf.setFont('helvetica', 'bold');
        pdf.text('CÓDIGO:', x + 5, y + 44);
        pdf.setFont('helvetica', 'normal');
        pdf.text(codigo, x + 17, y + 44);
        
        // Programa (con ajuste de texto)
        pdf.setFont('helvetica', 'bold');
        pdf.text('PROGRAMA:', x + 5, y + 48);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(6);
        
        // Dividir programa en líneas si es muy largo
        const maxWidth = 40;
        const programaLines = pdf.splitTextToSize(programa, maxWidth);
        let programaY = y + 51;
        for (let i = 0; i < Math.min(programaLines.length, 2); i++) {
            pdf.text(programaLines[i], x + 5, programaY);
            programaY += 3;
        }
        
        // Semestre
        pdf.setFontSize(7);
        pdf.setFont('helvetica', 'bold');
        pdf.text('SEMESTRE:', x + 55, y + 40);
        pdf.setFont('helvetica', 'normal');
        pdf.text(semestre, x + 55, y + 44);
        
        // Fecha de expedición
        const fecha = new Date().toLocaleDateString('es-CO');
        pdf.setFont('helvetica', 'bold');
        pdf.text('EXPEDICIÓN:', x + 55, y + 48);
        pdf.setFont('helvetica', 'normal');
        pdf.text(fecha, x + 55, y + 51);
        
        // Agregar código QR
        if (qrCodeDataURL) {
            try {
                pdf.addImage(qrCodeDataURL, 'PNG', x + 70, y + 18, 12, 12);
            } catch (error) {
                console.error('Error agregando QR:', error);
            }
        }
        
        // Línea para firma
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.2);
        pdf.line(x + 55, y + 35, x + 80, y + 35);
        pdf.setFontSize(5);
        pdf.text('FIRMA ESTUDIANTE', x + 58, y + 37);
        
        // Guardar PDF
        const fileName = `carnet_${nombres}_${apellidos}.pdf`.replace(/\s+/g, '_');
        pdf.save(fileName);
        
        showAlert('Carnet generado exitosamente', 'success');
        
    } catch (error) {
        showAlert('Error generando PDF: ' + error.message);
        console.error('Error:', error);
    } finally {
        isGenerating = false;
        button.innerHTML = originalText;
        button.disabled = false;
    }
}

// Event listeners para actualizar preview en tiempo real
document.getElementById('nombres').addEventListener('input', updatePreview);
document.getElementById('apellidos').addEventListener('input', updatePreview);
document.getElementById('documento').addEventListener('input', updatePreview);
document.getElementById('programa').addEventListener('input', updatePreview);
document.getElementById('codigo').addEventListener('input', updatePreview);
document.getElementById('semestre').addEventListener('change', updatePreview);

// Inicializar preview vacío
updatePreview();