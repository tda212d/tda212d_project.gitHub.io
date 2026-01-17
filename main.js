import { createClient } from '@supabase/supabase-js'

// ⚠️ อย่าลืมใส่ Key ของคุณตรงนี้
const supabaseUrl = 'https://ialbrdiswpmmdylgcgnm.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlhbGJyZGlzd3BtbWR5bGdjZ25tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2NTcwMTIsImV4cCI6MjA4NDIzMzAxMn0.bmcBgsqKy6-pA9C1YoCMBuDcFETeH7sN6lvW-Q6x310'
const supabase = createClient(supabaseUrl, supabaseKey)

// --- 1. READ: ดึงข้อมูลมาโชว์ ---
async function fetchProducts() {
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: false }) // ให้ของใหม่สุดขึ้นก่อน

  if (error) console.error('Error fetching:', error)
  else renderProducts(products)
}

// ฟังก์ชันวาดหน้าจอ
function renderProducts(products) {
  const container = document.getElementById('product-list')
  container.innerHTML = '' // เคลียร์ของเก่า

  products.forEach(product => {
    // เช็คว่ามีรูปไหม ถ้าไม่มีใช้รูปกันตาย
    const imgUrl = product.image_url || 'https://via.placeholder.com/300?text=No+Image';

    const card = document.createElement('div')
    card.className = 'bg-white rounded-lg shadow-lg overflow-hidden flex flex-col'
    card.innerHTML = `
      <img src="${imgUrl}" class="w-full h-48 object-cover">
      <div class="p-4 flex-grow">
        <h3 class="font-bold text-xl mb-1">${product.name}</h3>
        <p class="text-gray-600">ราคา: <span class="text-green-600 font-bold">${product.price}</span> บาท</p>
        <p class="text-sm text-gray-500">คงเหลือ: ${product.stock} ชิ้น</p>
      </div>
      <div class="p-4 border-t bg-gray-50 flex justify-between">
        <button class="btn-edit text-blue-500 hover:text-blue-700 font-bold" data-id="${product.id}">✏️ แก้ไข</button>
        <button class="btn-delete text-red-500 hover:text-red-700 font-bold" data-id="${product.id}">🗑️ ลบ</button>
      </div>
    `
    container.appendChild(card)
  })

  // ผูกปุ่มกดหลังจากสร้างการ์ดเสร็จ
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', (e) => deleteProduct(e.target.dataset.id))
  })
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => editProduct(e.target.dataset.id))
  })
}

// --- 2. CREATE: เพิ่มสินค้า ---
document.getElementById('add-product-form').addEventListener('submit', async (e) => {
  e.preventDefault() // ห้ามรีเฟรชหน้า

  const name = document.getElementById('p-name').value
  const price = document.getElementById('p-price').value
  const stock = document.getElementById('p-stock').value
  const image = document.getElementById('p-image').value

  const { error } = await supabase
    .from('products')
    .insert([{ name, price, stock, image_url: image }])

  if (error) {
    alert('เพิ่มสินค้าไม่สำเร็จ: ' + error.message)
  } else {
    document.getElementById('add-product-form').reset() // ล้างฟอร์ม
    fetchProducts() // โหลดข้อมูลใหม่ทันที
  }
})

// --- 3. DELETE: ลบสินค้า ---
async function deleteProduct(id) {
  if (!confirm('ยืนยันที่จะลบสินค้านี้?')) return;

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)

  if (error) alert('ลบไม่สำเร็จ: ' + error.message)
  else fetchProducts() // โหลดข้อมูลใหม่
}

// --- 4. UPDATE: แก้ไขสินค้า (แบบง่ายใช้ Prompt) ---
async function editProduct(id) {
  // ในงานจริงควรใช้ Modal สวยๆ แต่เพื่อความง่ายเราใช้ Prompt ถามทีละค่า
  const newPrice = prompt("กรอกราคาใหม่:")
  const newStock = prompt("กรอกจำนวนสต็อกใหม่:")

  if (newPrice && newStock) {
    const { error } = await supabase
      .from('products')
      .update({ price: newPrice, stock: newStock })
      .eq('id', id)

    if (error) alert('แก้ไขไม่สำเร็จ: ' + error.message)
    else fetchProducts() // โหลดข้อมูลใหม่
  }
}

// เริ่มทำงาน
fetchProducts()