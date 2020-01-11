data_wallet
=========

Open your data wallet in order to manage, buy & publish your data asssets:

 * on clicking the provided button in the main toolbar
   ![main toolabr button](icon.png)
 * More


Options
-------

This nbextension provides option configurable using the
[jupyter_nbextensions_configurator](https://github.com/Jupyter-contrib/jupyter_nbextensions_configurator).

Extended functionality comming soon!


Internals
---------

Cells are marked as initialization cells in their metadata, as

  cell.metadata.init_cell = true

The running of initialization cells on kernel ready is bound to the Jupyter
event `kernel_ready.Kernel`.
