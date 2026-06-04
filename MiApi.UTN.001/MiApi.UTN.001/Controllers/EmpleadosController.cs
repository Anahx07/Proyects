using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MiApi.UTN._001.Data;
using MiAppUTN.Modelos;

namespace MiApi.UTN._001.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EmpleadosController : ControllerBase
    {
        private readonly MiApiUTN_001Context _context;

        public EmpleadosController(MiApiUTN_001Context context)
        {
            _context = context;
        }
            [HttpGet("EstadisticaSalarios")]

       
        public async Task<ActionResult<EstadisticaSalarios>> EstadisticaSalarios()
        {
            var SalarioMaximo = await _context.Empleados.MaxAsync(e => e.Salario);   //expresiones lambda
            var SalarioMinimo = await _context.Empleados.MinAsync(e => e.Salario);
            var SalarioPromedio = await _context.Empleados.AverageAsync(e => e.Salario);
            var cantidadEmpleados = await _context.Empleados.CountAsync();
            var pagoTotal = await _context.Empleados.SumAsync(e => e.Salario + e.Comision);

            var empleadoAntiguo = await _context.Empleados
                .Include (e=> e.Persona)
                .OrderBy(e => e.FechaIngreso)
                .FirstOrDefaultAsync();

            var empleadoReciente = await _context.Empleados
                .Include(e => e.Persona)
                .OrderBy(e => e.FechaIngreso)
                .FirstOrDefaultAsync();

            var resultado = new EstadisticaSalarios
            {
                SalarioMaximo = SalarioMaximo,
                SalarioMinimo = SalarioMinimo,
                SalarioPromedio = SalarioPromedio,
                PagoTotal = pagoTotal, 
                CantidadEmpleados = cantidadEmpleados,
                EmpleadoAntiguo = empleadoAntiguo != null ? $" {empleadoAntiguo.Persona.Nombre} {empleadoAntiguo.Persona.Apellido}" : "N/A",
                EmpleadoReciente = empleadoReciente != null ? $" {empleadoReciente.Persona.Nombre} {empleadoReciente.Persona.Apellido}" : "N/A"
            };
            return resultado;
        }

        // GET: api/Empleados
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Empleado>>> GetEmpleado()
        {
            return await _context.Empleados.ToListAsync();
        }

        // GET: api/Empleados/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Empleado>> GetEmpleado(int id)
        {
            var empleado = await _context
                .Empleados
                .Include(e => e.Persona) // Incluir la información de Persona
                .Include(e => e.Cargo)    // Incluir la información de Cargo
                .Where(e => e.Id == id)       // Filtrar por el ID del empleado
                .FirstOrDefaultAsync();

            if (empleado == null)
            {
                return NotFound();
            }

            return empleado;
        }

        // PUT: api/Empleados/5
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{id}")]
        public async Task<IActionResult> PutEmpleado(int id, Empleado empleado)
        {
            if (id != empleado.Id)
            {
                return BadRequest();
            }

            _context.Entry(empleado).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EmpleadoExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // POST: api/Empleados
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        public async Task<ActionResult<Empleado>> PostEmpleado(Empleado empleado)
        {
            _context.Empleados.Add(empleado);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetEmpleado", new { id = empleado.Id }, empleado);
        }

        // DELETE: api/Empleados/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmpleado(int id)
        {
            var empleado = await _context.Empleados.FindAsync(id);
            if (empleado == null)
            {
                return NotFound();
            }

            _context.Empleados.Remove(empleado);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool EmpleadoExists(int id)
        {
            return _context.Empleados.Any(e => e.Id == id);
        }
    }
}
