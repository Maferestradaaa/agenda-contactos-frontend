<template>
  <div class="agenda-container">
    <!-- Header -->
    <div class="agenda-header">
      <h1><i class="fas fa-address-book"></i> Mis Contactos</h1>
      
      <div class="header-controls">
        <!-- Buscador -->
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input 
            v-model="search" 
            placeholder="Buscar contacto..." 
            @input="filterContacts"
          />
        </div>
        
        <!-- Botón nuevo -->
        <button @click="openModal(null)" class="btn-new">
          <i class="fas fa-plus"></i> Nuevo Contacto
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Cargando contactos...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="error">
      <i class="fas fa-exclamation-triangle"></i>
      <p>{{ error }}</p>
      <button @click="fetchContacts">Reintentar</button>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="contacts.length === 0" class="empty">
      <div class="empty-icon">
        <i class="fas fa-address-book"></i>
      </div>
      <h3>No tienes contactos aún</h3>
      <p>Comienza agregando tu primer contacto</p>
      <button @click="openModal(null)" class="btn-add-first">
        <i class="fas fa-user-plus"></i> Crear Primer Contacto
      </button>
    </div>

    <!-- Lista de contactos -->
    <div v-else class="contacts-list">
      <div class="contacts-count">
        Mostrando {{ filteredContacts.length }} de {{ contacts.length }} contactos
      </div>
      
      <div class="contacts-grid">
        <div 
          v-for="contact in filteredContacts" 
          :key="contact.id" 
          class="contact-card"
        >
          <div class="contact-header">
            <div class="avatar">
              {{ getInitials(contact.nombre, contact.apellido) }}
            </div>
            <h3>{{ contact.nombre }} {{ contact.apellido }}</h3>
          </div>
          
          <div class="contact-info">
            <p><i class="fas fa-phone"></i> {{ contact.telefono }}</p>
            <p v-if="contact.email"><i class="fas fa-envelope"></i> {{ contact.email }}</p>
            <p v-if="contact.direccion"><i class="fas fa-map-marker-alt"></i> {{ contact.direccion }}</p>
            <p v-if="contact.notas" class="notes">{{ contact.notas }}</p>
          </div>
          
          <div class="contact-actions">
            <button @click="editContact(contact)" class="btn-edit">
              <i class="fas fa-edit"></i> Editar
            </button>
            <button @click="deleteContact(contact.id)" class="btn-delete">
              <i class="fas fa-trash"></i> Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para crear/editar -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h2>{{ editing ? 'Editar Contacto' : 'Nuevo Contacto' }}</h2>
          <button @click="closeModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <form @submit.prevent="saveContact" class="modal-form">
          <div class="form-group">
            <label>Nombre *</label>
            <input v-model="form.nombre" type="text" required>
          </div>
          
          <div class="form-group">
            <label>Apellido</label>
            <input v-model="form.apellido" type="text">
          </div>
          
          <div class="form-group">
            <label>Teléfono *</label>
            <input v-model="form.telefono" type="text" required>
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input v-model="form.email" type="email">
          </div>
          
          <div class="form-group">
            <label>Dirección</label>
            <input v-model="form.direccion" type="text">
          </div>
          
          <div class="form-group">
            <label>Notas</label>
            <textarea v-model="form.notas"></textarea>
          </div>
          
          <div class="modal-buttons">
            <button type="button" @click="closeModal" class="btn-cancel">
              Cancelar
            </button>
            <button type="submit" class="btn-save">
              {{ editing ? 'Actualizar' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../services/api";
import { useAuthStore } from "../stores/auth";

const authStore = useAuthStore();

// Estado
const contacts = ref([]);
const filteredContacts = ref([]);
const loading = ref(false);
const error = ref("");
const search = ref("");

// Modal y formulario
const showModal = ref(false);
const editing = ref(false);

const form = ref({
  id: null,
  nombre: "",
  apellido: "",
  telefono: "",
  email: "",
  direccion: "",
  notas: "",
});

// Obtener contactos
const fetchContacts = async () => {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await api.get("/contactos/index.php");

    if (data.ok) {
      contacts.value = data.data || [];
      filteredContacts.value = [...contacts.value];
    } else {
      throw new Error(data.message || "Error al cargar contactos");
    }
  } catch (err) {
    console.error("Error:", err);
    error.value = "Error al cargar contactos: " + err.message;
  } finally {
    loading.value = false;
  }
};

// Filtrar contactos
const filterContacts = () => {
  if (!search.value.trim()) {
    filteredContacts.value = [...contacts.value];
    return;
  }

  const query = search.value.toLowerCase();
  filteredContacts.value = contacts.value.filter((c) => {
    return (
      c.nombre.toLowerCase().includes(query) ||
      (c.apellido && c.apellido.toLowerCase().includes(query)) ||
      c.telefono.includes(query) ||
      (c.email && c.email.toLowerCase().includes(query))
    );
  });
};

// Iniciales para avatar
const getInitials = (nombre, apellido) => {
  return (nombre[0] + (apellido ? apellido[0] : "")).toUpperCase();
};

// Abrir modal
const openModal = (contact) => {
  editing.value = !!contact;
  if (contact) {
    form.value = { ...contact };
  } else {
    form.value = {
      id: null,
      nombre: "",
      apellido: "",
      telefono: "",
      email: "",
      direccion: "",
      notas: "",
    };
  }
  showModal.value = true;
};

// Cerrar modal
const closeModal = () => {
  showModal.value = false;
};

// Guardar contacto (crear o editar)
const saveContact = async () => {
  try {
    const body = {
      nombre: form.value.nombre,
      apellido: form.value.apellido,
      telefono: form.value.telefono,
      email: form.value.email,
      direccion: form.value.direccion,
      notas: form.value.notas,
    };

    let response;

    if (editing.value && form.value.id) {
      response = await api.put(`/contactos/actualizar.php?id=${form.value.id}`, body);
    } else {
      response = await api.post("/contactos/crear.php", body);
    }

    const data = response.data;

    if (data.ok) {
      alert(editing.value ? "Contacto actualizado" : "Contacto creado");
      closeModal();
      fetchContacts();
    } else {
      throw new Error(data.message || "Error al guardar contacto");
    }
  } catch (err) {
    console.error("Error al guardar:", err);
    alert("Error al guardar: " + err.message);
  }
};

// Eliminar contacto
const deleteContact = async (id) => {
  if (!confirm("¿Seguro que quieres eliminar este contacto?")) return;

  try {
    const { data } = await api.delete(`/contactos/eliminar.php?id=${id}`);

    if (data.ok) {
      alert("Contacto eliminado");
      fetchContacts();
    } else {
      throw new Error(data.message || "Error al eliminar contacto");
    }
  } catch (err) {
    console.error("Error al eliminar:", err);
    alert("Error al eliminar: " + err.message);
  }
};

onMounted(() => {
  if (authStore.isAuthenticated) {
    fetchContacts();
  }
});
</script>


<style scoped>
.agenda-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* Header */
.agenda-header {
  margin-bottom: 30px;
}

.agenda-header h1 {
  font-size: 2.5rem;
  color: #2d3748;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.header-controls {
  display: flex;
  gap: 20px;
  align-items: center;
}

.search-box {
  flex: 1;
  position: relative;
  max-width: 500px;
}

.search-box i {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
}

.search-box input {
  width: 100%;
  padding: 12px 15px 12px 45px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 1rem;
}

.search-box input:focus {
  outline: none;
  border-color: #667eea;
}

.btn-new {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.btn-new:hover {
  background: linear-gradient(135deg, #5a67d8, #6b46c1);
  transform: translateY(-2px);
}

/* Loading */
.loading {
  text-align: center;
  padding: 60px 20px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error */
.error {
  background: #fff5f5;
  border: 1px solid #fed7d7;
  border-radius: 12px;
  padding: 30px;
  text-align: center;
  color: #c53030;
}

.error i {
  font-size: 2.5rem;
  margin-bottom: 15px;
}

.error button {
  background: #e53e3e;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  margin-top: 15px;
  cursor: pointer;
}

/* Empty state */
.empty {
  background: white;
  border: 2px dashed #e2e8f0;
  border-radius: 15px;
  padding: 60px 30px;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  color: #cbd5e0;
  margin-bottom: 20px;
}

.empty h3 {
  font-size: 1.8rem;
  color: #4a5568;
  margin-bottom: 10px;
}

.empty p {
  color: #718096;
  margin-bottom: 30px;
}

.btn-add-first {
  background: #667eea;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-add-first:hover {
  background: #5a67d8;
}

/* Contacts list */
.contacts-count {
  color: #718096;
  margin-bottom: 20px;
  font-size: 0.95rem;
}

.contacts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.contact-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.contact-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

.contact-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.avatar {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  color: white;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.contact-header h3 {
  margin: 0;
  color: #2d3748;
  font-size: 1.3rem;
}

.contact-info {
  margin-bottom: 20px;
}

.contact-info p {
  margin: 8px 0;
  color: #4a5568;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.95rem;
}

.contact-info .notes {
  background: #f7fafc;
  padding: 10px;
  border-radius: 6px;
  font-style: italic;
  color: #718096;
  margin-top: 15px;
}

.contact-actions {
  display: flex;
  gap: 10px;
}

.btn-edit, .btn-delete {
  flex: 1;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 500;
}

.btn-edit {
  color: #3182ce;
  border-color: #bee3f8;
}

.btn-edit:hover {
  background: #ebf8ff;
  border-color: #90cdf4;
}

.btn-delete {
  color: #e53e3e;
  border-color: #fed7d7;
}

.btn-delete:hover {
  background: #fff5f5;
  border-color: #fc8181;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 15px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  color: #2d3748;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #a0aec0;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
}

.close-btn:hover {
  background: #edf2f7;
}

.modal-form {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #4a5568;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
}

.form-group textarea {
  min-height: 100px;
  resize: vertical;
}

.modal-buttons {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

.btn-cancel, .btn-save {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel {
  background: #e2e8f0;
  color: #4a5568;
}

.btn-cancel:hover {
  background: #cbd5e0;
}

.btn-save {
  background: #667eea;
  color: white;
}

.btn-save:hover {
  background: #5a67d8;
}

/* Responsive */
@media (max-width: 768px) {
  .header-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    max-width: 100%;
  }
  
  .contacts-grid {
    grid-template-columns: 1fr;
  }
  
  .contact-header {
    flex-direction: column;
    text-align: center;
  }
  
  .contact-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .agenda-header h1 {
    font-size: 2rem;
  }
  
  .modal {
    margin: 10px;
  }
}
</style>