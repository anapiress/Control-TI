const prisma = require('../lib/prisma');

function validateEquipmentFields(data) {
  const {
    name,
    category,
    brand,
    model,
    quantity,
    location,
    status
  } = data;

  if (!name || !category || !brand || !model || quantity === undefined || !location || !status) {
    return 'Preencha todos os campos obrigatórios';
  }

  if (Number(quantity) < 0) {
    return 'A quantidade não pode ser negativa';
  }

  return null;
}

async function createEquipment(req, res) {
  try {
    const errorMessage = validateEquipmentFields(req.body);

    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const {
      name,
      category,
      brand,
      model,
      serialNumber,
      assetTag,
      quantity,
      location,
      status
    } = req.body;

    const equipment = await prisma.equipment.create({
      data: {
        name,
        category,
        brand,
        model,
        serialNumber: serialNumber || null,
        assetTag: assetTag || null,
        quantity: Number(quantity),
        location,
        status
      }
    });

    return res.status(201).json(equipment);
  } catch (error) {
    console.error(error);

    if (error.code === 'P2002') {
      return res.status(400).json({
        message: 'Número de série ou patrimônio já cadastrado'
      });
    }

    return res.status(500).json({ message: 'Erro ao criar equipamento' });
  }
}

async function listEquipments(req, res) {
  try {
    const equipments = await prisma.equipment.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json(equipments);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro ao listar equipamentos' });
  }
}

async function getEquipmentById(req, res) {
  try {
    const { id } = req.params;

    const equipment = await prisma.equipment.findUnique({
      where: {
        id: Number(id)
      }
    });

    if (!equipment) {
      return res.status(404).json({ message: 'Equipamento não encontrado' });
    }

    return res.json(equipment);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro ao buscar equipamento' });
  }
}

async function updateEquipment(req, res) {
  try {
    const { id } = req.params;
    const equipmentId = Number(id);

    if (!Number.isInteger(equipmentId) || equipmentId <= 0) {
      return res.status(400).json({ message: 'ID de equipamento invalido' });
    }

    const equipmentExists = await prisma.equipment.findUnique({
      where: { id: equipmentId }
    });

    if (!equipmentExists) {
      return res.status(404).json({ message: 'Equipamento não encontrado' });
    }

    const errorMessage = validateEquipmentFields(req.body);

    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const {
      name,
      category,
      brand,
      model,
      serialNumber,
      assetTag,
      quantity,
      location,
      status
    } = req.body;

    const equipment = await prisma.equipment.update({
      where: {
        id: equipmentId
      },
      data: {
        name,
        category,
        brand,
        model,
        serialNumber: serialNumber || null,
        assetTag: assetTag || null,
        quantity: Number(quantity),
        location,
        status
      }
    });

    return res.json(equipment);
  } catch (error) {
    console.error(error);

    if (error.code === 'P2002') {
      return res.status(400).json({
        message: 'Número de série ou patrimônio já cadastrado'
      });
    }

    return res.status(500).json({ message: 'Erro ao atualizar equipamento' });
  }
}

async function deleteEquipment(req, res) {
  try {
    const { id } = req.params;
    const equipmentId = Number(id);

    if (!Number.isInteger(equipmentId) || equipmentId <= 0) {
      return res.status(400).json({ message: 'ID de equipamento invalido' });
    }

    const equipmentExists = await prisma.equipment.findUnique({
      where: { id: equipmentId }
    });

    if (!equipmentExists) {
      return res.status(404).json({ message: 'Equipamento não encontrado' });
    }

    await prisma.$transaction([
      prisma.movement.deleteMany({
        where: {
          equipmentId
        }
      }),
      prisma.equipment.delete({
        where: {
          id: equipmentId
        }
      })
    ]);

    return res.json({ message: 'Equipamento removido com sucesso' });
  } catch (error) {
    console.error(error);

    if (error.code === 'P2003') {
      return res.status(409).json({
        message: 'Não é possível excluir o equipamento porque ele possui movimentações vinculadas'
      });
    }

    return res.status(500).json({ message: 'Erro ao remover equipamento' });
  }
}

module.exports = {
  createEquipment,
  listEquipments,
  getEquipmentById,
  updateEquipment,
  deleteEquipment
};
