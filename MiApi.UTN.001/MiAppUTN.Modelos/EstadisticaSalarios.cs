using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace MiAppUTN.Modelos
{
    public class EstadisticaSalarios
    {
        public double SalarioMaximo { get; set; }
        public double SalarioMinimo { get; set; }
        public double SalarioPromedio { get; set; }
        public int CantidadEmpleados { get; set; } = 0;
        public double PagoTotal { get; set; }

        public string EmpleadoAntiguo { get; set; }
        public string EmpleadoReciente { get; set; }
    }
}
