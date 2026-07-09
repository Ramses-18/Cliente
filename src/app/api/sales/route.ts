import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('clientId');

    const where = clientId ? { clientId } : {};

    const sales = await db.sale.findMany({
      where,
      orderBy: { saleDate: 'desc' },
      include: { client: { select: { id: true, name: true, phone: true } } },
    });

    return NextResponse.json(sales);
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener ventas' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, description, amount, paymentStatus, amountPaid, saleDate } = body;

    if (!clientId || !description || !amount) {
      return NextResponse.json(
        { error: 'Cliente, descripción y monto son obligatorios' },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json({ error: 'El monto debe ser mayor a 0' }, { status: 400 });
    }

    const validStatuses = ['PAGADO', 'ADEUDADO', 'PARCIAL'];
    if (!validStatuses.includes(paymentStatus)) {
      return NextResponse.json({ error: 'Estado de pago inválido' }, { status: 400 });
    }

    const paidAmount = paymentStatus === 'PAGADO' ? amount : (amountPaid || 0);

    if (paymentStatus === 'PARCIAL' && paidAmount >= amount) {
      return NextResponse.json(
        { error: 'El monto pagado debe ser menor al total para pago parcial' },
        { status: 400 }
      );
    }

    if (paymentStatus === 'PARCIAL' && paidAmount <= 0) {
      return NextResponse.json(
        { error: 'El monto pagado debe ser mayor a 0 para pago parcial' },
        { status: 400 }
      );
    }

    const sale = await db.sale.create({
      data: {
        clientId,
        description: description.trim(),
        amount: parseFloat(amount),
        paymentStatus,
        amountPaid: parseFloat(paidAmount),
        saleDate: saleDate ? new Date(saleDate) : new Date(),
      },
      include: { client: { select: { id: true, name: true } } },
    });

    return NextResponse.json(sale, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Error al crear venta' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, description, amount, paymentStatus, amountPaid, saleDate } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID es obligatorio' }, { status: 400 });
    }

    const validStatuses = ['PAGADO', 'ADEUDADO', 'PARCIAL'];
    if (paymentStatus && !validStatuses.includes(paymentStatus)) {
      return NextResponse.json({ error: 'Estado de pago inválido' }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};
    if (description !== undefined) updateData.description = description.trim();
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (paymentStatus !== undefined) {
      updateData.paymentStatus = paymentStatus;
      if (paymentStatus === 'PAGADO') {
        updateData.amountPaid = parseFloat(amount || '0');
      }
    }
    if (amountPaid !== undefined && paymentStatus === 'PARCIAL') {
      updateData.amountPaid = parseFloat(amountPaid);
    }
    if (saleDate !== undefined) updateData.saleDate = new Date(saleDate);

    const sale = await db.sale.update({
      where: { id },
      data: updateData,
      include: { client: { select: { id: true, name: true } } },
    });

    return NextResponse.json(sale);
  } catch (error) {
    return NextResponse.json({ error: 'Error al actualizar venta' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID es obligatorio' }, { status: 400 });
    }

    await db.sale.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error al eliminar venta' }, { status: 500 });
  }
}