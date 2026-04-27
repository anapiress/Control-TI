const prisma = require("../lib/prisma");

async function listUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return res.json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro ao listar usuarios" });
  }
}

async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    const userId = Number(id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "ID de usuario invalido" });
    }

    const userExists = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
      },
    });

    if (!userExists) {
      return res.status(404).json({ message: "Usuario nao encontrado" });
    }

    if (req.user.id === userId) {
      return res.status(403).json({
        message: "Voce nao pode excluir seu proprio usuario",
      });
    }

    if (userExists.role === "admin") {
      const adminCount = await prisma.user.count({
        where: { role: "admin" },
      });

      if (adminCount === 1) {
        return res.status(409).json({
          message: "Nao e possivel excluir o ultimo usuario administrador",
        });
      }
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return res.json({ message: "Usuario removido com sucesso" });
  } catch (error) {
    console.error(error);

    if (error.code === "P2003") {
      return res.status(409).json({
        message: "Nao e possivel excluir o usuario porque ele possui movimentacoes vinculadas",
      });
    }

    return res.status(500).json({ message: "Erro ao remover usuario" });
  }
}

module.exports = { listUsers, deleteUser };
