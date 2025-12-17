sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("medicalBilling.controller.Main", {

        onInit: function () {
  
            var oModel = new JSONModel();
            oModel.loadData("model/data.json");

            oModel.attachRequestCompleted(function () {
                var oData = oModel.getData();
                oData.selectedMedicines = [];
                oData.grandTotal = 0;
                oData.patientName = "";
                oData.patientAge = "";
                oModel.setData(oData);
            });

            this.getView().setModel(oModel);
        },

        /* ================= Suggest ================= */

        onSuggest: function (oEvent) {
            var sValue = oEvent.getParameter("suggestValue");
            var oBinding = oEvent.getSource().getBinding("suggestionItems");

            if (sValue) {
                oBinding.filter([
                    new Filter("name", FilterOperator.Contains, sValue)
                ]);
            } else {
                oBinding.filter([]);
            }
        },

        /* ================= Select Medicine ================= */

        onMedicineSelect: function (oEvent) {
            var sName = oEvent.getParameter("selectedItem").getText();
            var oModel = this.getView().getModel();

            var aMedicines = oModel.getProperty("/medicines");
            var aSelected = oModel.getProperty("/selectedMedicines");

            // Check duplicate
            for (var j = 0; j < aSelected.length; j++) {
                if (aSelected[j].name === sName) {
                    aSelected[j].qty += 1;
                    aSelected[j].total = aSelected[j].qty * aSelected[j].price;
                    this._calculateGrandTotal();
                    this.byId("productInput").setValue("");
                    oModel.refresh(true);
                    return;
                }
            }

            // New medicine
            for (var i = 0; i < aMedicines.length; i++) {
                if (aMedicines[i].name === sName) {
                    aSelected.push({
                        name: aMedicines[i].name,
                        price: aMedicines[i].price,
                        qty: 1,
                        total: aMedicines[i].price
                    });
                    break;
                }
            }

            oModel.setProperty("/selectedMedicines", aSelected);
            this._calculateGrandTotal();
            this.byId("productInput").setValue("");
        },

        /* ================= Qty Change ================= */

        onQtyChange: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            var oItem = oContext.getObject();

            oItem.total = oItem.qty * oItem.price;
            this._calculateGrandTotal();
            this.getView().getModel().refresh(true);
        },

        /* ================= Remove Item ================= */

        onRemoveItem: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            var iIndex = oContext.getPath().split("/")[2];

            var oModel = this.getView().getModel();
            var aSelected = oModel.getProperty("/selectedMedicines");

            aSelected.splice(iIndex, 1);
            oModel.setProperty("/selectedMedicines", aSelected);

            this._calculateGrandTotal();
        },

        /* ================= Grand Total ================= */

        _calculateGrandTotal: function () {
            var oModel = this.getView().getModel();
            var aSelected = oModel.getProperty("/selectedMedicines");

            var iTotal = 0;
            for (var i = 0; i < aSelected.length; i++) {
                iTotal += aSelected[i].total;
            }

            oModel.setProperty("/grandTotal", iTotal);
        },
        

        onPrintBill: function () {
    var oModel = this.getView().getModel();

    var sName = this.byId("patientName").getValue();
    var sAge = this.byId("patientAge").getValue();
    var aItems = oModel.getProperty("/selectedMedicines");

    if (!sName || !sAge) {
        sap.m.MessageToast.show("Please enter patient name and age");
        return;
    }

    if (!aItems.length) {
        sap.m.MessageToast.show("No medicines selected");
        return;
    }

    oModel.setProperty("/patientName", sName);
    oModel.setProperty("/patientAge", sAge);

    window.print();
}
    });
});
